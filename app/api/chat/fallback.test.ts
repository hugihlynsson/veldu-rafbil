import { describe, expect, it } from 'vitest'
import { streamText } from 'ai'
import { convertArrayToReadableStream, MockLanguageModelV4 } from 'ai/test'

import { withFallback } from './fallback'

const usage = {
  inputTokens: { total: 10, noCache: 10, cacheRead: 0, cacheWrite: 0 },
  outputTokens: { total: 20, text: 20, reasoning: 0 },
}

const finish = {
  type: 'finish' as const,
  finishReason: { unified: 'stop' as const, raw: 'stop' },
  usage,
}

const saying = (...words: string[]) => [
  { type: 'text-start' as const, id: 't' },
  ...words.map((delta) => ({ type: 'text-delta' as const, id: 't', delta })),
  { type: 'text-end' as const, id: 't' },
]

const overloaded = new Error('Server overloaded')

const modelStreaming = (...parts: object[]) =>
  new MockLanguageModelV4({
    doStream: async () => ({
      stream: convertArrayToReadableStream([
        { type: 'stream-start', warnings: [] },
        ...parts,
      ] as never),
    }),
  })

const throwing = () =>
  new MockLanguageModelV4({
    doStream: async () => {
      throw overloaded
    },
  })

const answer = async (
  primary: MockLanguageModelV4,
  fallback: MockLanguageModelV4,
  abortSignal?: AbortSignal,
) => {
  const failures: unknown[] = []
  const result = streamText({
    model: withFallback(primary, fallback, (error) => failures.push(error)),
    prompt: 'Spurning?',
    abortSignal,
    onError: () => {},
  })
  let text = ''
  let error: unknown
  try {
    for await (const part of result.fullStream) {
      if (part.type === 'text-delta') text += part.text
      if (part.type === 'error') error = part.error
    }
  } catch (thrown) {
    error = thrown
  }
  return { text, error, failures }
}

describe('withFallback', () => {
  it('leaves an answer the primary gives alone', async () => {
    const fallback = modelStreaming(...saying('Nei.'), finish)
    const { text, failures } = await answer(
      modelStreaming(
        { type: 'reasoning-start', id: 'r' },
        ...saying('Já', '.'),
        finish,
      ),
      fallback,
    )
    expect(text).toBe('Já.')
    expect(failures).toEqual([])
    expect(fallback.doStreamCalls).toHaveLength(0)
  })

  it('asks the fallback when the primary refuses the call', async () => {
    const fallback = modelStreaming(...saying('Nei.'), finish)
    const { text, failures } = await answer(throwing(), fallback)
    expect(text).toBe('Nei.')
    expect(failures).toEqual([overloaded])
  })

  // OpenAI can fail after it has started streaming, as `response.failed`
  it('asks the fallback when the stream fails before any text', async () => {
    const fallback = modelStreaming(...saying('Nei.'), finish)
    const { text, failures } = await answer(
      modelStreaming(
        { type: 'response-metadata', modelId: 'gpt-6.2-sol' },
        { type: 'reasoning-start', id: 'r' },
        { type: 'error', error: overloaded },
      ),
      fallback,
    )
    expect(text).toBe('Nei.')
    expect(failures).toEqual([overloaded])
  })

  it('gives the fallback the same call', async () => {
    const fallback = modelStreaming(...saying('Nei.'), finish)
    await answer(throwing(), fallback)
    expect(fallback.doStreamCalls[0]?.prompt).toMatchObject([
      { role: 'user', content: [{ type: 'text', text: 'Spurning?' }] },
    ])
  })

  // Starting afresh would change the answer under the reader's eyes
  it('lets a primary that has shown text fail', async () => {
    const fallback = modelStreaming(...saying('Nei.'), finish)
    const { text, error, failures } = await answer(
      modelStreaming(
        { type: 'text-start', id: 't' },
        { type: 'text-delta', id: 't', delta: 'Hálf' },
        { type: 'error', error: overloaded },
      ),
      fallback,
    )
    expect(text).toBe('Hálf')
    expect(error).toBe(overloaded)
    expect(failures).toEqual([])
    expect(fallback.doStreamCalls).toHaveLength(0)
  })

  it('lets a primary that has called a tool fail', async () => {
    const fallback = modelStreaming(...saying('Nei.'), finish)
    const { failures } = await answer(
      modelStreaming(
        { type: 'tool-input-start', id: 'c', toolName: 'fetchCarDetails' },
        { type: 'error', error: overloaded },
      ),
      fallback,
    )
    expect(failures).toEqual([])
    expect(fallback.doStreamCalls).toHaveLength(0)
  })

  // A visitor who left is not a provider failing, and the fallback is paid
  it('asks nothing more of anyone once the visitor has left', async () => {
    const left = new AbortController()
    const fallback = modelStreaming(...saying('Nei.'), finish)
    const primary = new MockLanguageModelV4({
      doStream: async () => {
        left.abort()
        throw new Error('Aborted')
      },
    })
    const { failures } = await answer(primary, fallback, left.signal)
    expect(failures).toEqual([])
    expect(fallback.doStreamCalls).toHaveLength(0)
  })
})
