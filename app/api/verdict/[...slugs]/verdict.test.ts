import { createHash } from 'node:crypto'
import { afterEach, describe, expect, it, vi } from 'vitest'

import cars, { type Car } from '@/modules/data/cars'
import { carSlug } from '@/modules/data/getCarId'
import type { VerdictEvent } from '@/modules/detail/verdictEvents'
import { fableVerdictPrompt, solVerdictPrompt, verdictPrompt } from './prompt'

const [a, b] = cars.filter((car) => !car.evDatabaseUrl) as [Car, Car]
const words = Array.from({ length: 60 }, () => 'orð')

const writing = (text: ReadonlyArray<string>) =>
  text.map((word) => ({ type: 'text-delta', text: `${word} ` }))

interface Answer {
  finish?: string
  parts?: ReadonlyArray<object>
  /** The model the provider says answered */
  modelId?: string
}

const failing = (...before: ReadonlyArray<object>): Answer => ({
  parts: [...before, { type: 'error', error: new Error('Overloaded') }],
})

// Each model's answer in turn, streamed as `parts` and ending with `finish`
const answering = (...answers: Answer[]) => {
  const calls: unknown[] = []
  const logged: object[] = []
  vi.resetModules()
  vi.doMock('next/cache', () => ({
    unstable_cache: (read: () => Promise<unknown>) => read,
  }))
  vi.doMock('next/server', () => ({ after: () => {} }))
  vi.doMock('@/app/api/publicEndpoint', () => ({
    deployment: () => ({}),
    logAfterResponse: async (event: () => Promise<object>) =>
      logged.push(await event()),
  }))
  vi.doMock('@ai-sdk/anthropic', () => ({ anthropic: () => 'claude' }))
  vi.doMock('@ai-sdk/openai', () => ({ openai: () => 'sol' }))
  vi.doMock('ai', () => ({
    streamText: (call: unknown) => {
      const {
        finish = 'stop',
        parts = writing(words),
        modelId = calls.length === 0 ? 'claude-opus-5-6' : 'gpt-6.2-sol',
      } = answers[calls.length] ?? {}
      calls.push(call)
      return {
        stream: (async function* () {
          yield* parts
        })(),
        finishReason: Promise.resolve(finish),
        rawFinishReason: Promise.resolve(finish.toUpperCase()),
        usage: Promise.resolve({ outputTokens: 10 }),
        finalStep: Promise.resolve({ response: { modelId } }),
      }
    },
  }))
  return { calls, logged }
}

const finished = async (): Promise<VerdictEvent[]> => {
  const { writeVerdict } = await import('./verdict')
  const job = writeVerdict([a, b])
  await vi.waitFor(() =>
    expect(['verdict', 'error']).toContain(job.events.at(-1)?.type),
  )
  return job.events
}

const last = (events: VerdictEvent[]) => events.at(-1)?.type

afterEach(() => {
  for (const mocked of [
    'next/cache',
    'next/server',
    '@/app/api/publicEndpoint',
    '@ai-sdk/anthropic',
    '@ai-sdk/openai',
    'ai',
  ])
    vi.doUnmock(mocked)
})

describe('peekVerdict', () => {
  // As Next keys it, so a key that carries the callback's source would differ
  // between the page's bundle and the route's
  const keyedOnSource = () => {
    const kept = new Map<string, unknown>()
    vi.doMock('next/cache', () => ({
      unstable_cache:
        (read: () => Promise<unknown>, parts: string[]) => async () => {
          const key = `${read.toString()}-${parts.join(',')}`
          if (!kept.has(key)) kept.set(key, await read())
          return kept.get(key)
        },
    }))
    return kept
  }

  it('reads the verdict the route kept, under a key no compiler changes', async () => {
    answering()
    const kept = keyedOnSource()
    expect(last(await finished())).toBe('verdict')
    const { peekVerdict } = await import('./verdict')
    expect(await peekVerdict([b, a])).toMatchObject({
      paragraphs: expect.any(Array),
    })
    for (const key of kept.keys()) expect(key).not.toMatch(/=>|throw/)
  })

  // Pinned, as a key that drifts would have every set they compared bought
  // again
  it.each([
    ['Sol', 'gpt-6.2-sol low', solVerdictPrompt],
    ['Fable', 'claude-fable-5-2 low', fableVerdictPrompt],
  ])('reads the verdict %s kept before Opus', async (_, model, promptFor) => {
    answering()
    const kept = keyedOnSource()
    const { system, prompt } = promptFor(
      [a, b].toSorted((x, y) => carSlug(x).localeCompare(carSlug(y))),
    )
    const key = createHash('sha256')
      .update(`${model}\n${system}\n${prompt}`)
      .digest('hex')
    const earlier = { paragraphs: ['Þetta var skrifað áður.'] }
    kept.set(`verdict-verdict,${key}`, earlier)
    const { peekVerdict } = await import('./verdict')
    expect(await peekVerdict([b, a])).toEqual(earlier)
  })

  it('keeps what Sol wrote in place of Opus under the key of Sol', async () => {
    answering(failing())
    const kept = keyedOnSource()
    expect(last(await finished())).toBe('verdict')
    const { system, prompt } = solVerdictPrompt(
      [a, b].toSorted((x, y) => carSlug(x).localeCompare(carSlug(y))),
    )
    const key = createHash('sha256')
      .update(`gpt-6.2-sol low\n${system}\n${prompt}`)
      .digest('hex')
    expect([...kept.keys()]).toEqual([`verdict-verdict,${key}`])
  })
})

describe('writeVerdict', () => {
  it('asks Opus once', async () => {
    const { calls, logged } = answering()
    expect(last(await finished())).toBe('verdict')
    expect(calls).toHaveLength(1)
    expect(calls[0]).toMatchObject({
      model: 'claude',
      instructions: verdictPrompt([a, b]).system,
      providerOptions: { anthropic: { effort: 'low', fallbacks: 'default' } },
    })
    await vi.waitFor(() => expect(logged).toHaveLength(1))
    expect(logged[0]).toMatchObject({ model: 'claude-opus-5-6' })
  })

  it('has Sol write the verdict, by its own rules, when Opus fails', async () => {
    const { calls, logged } = answering(failing())
    const events = await finished()
    expect(last(events)).toBe('verdict')
    expect(events.some((event) => event.type === 'restart')).toBe(false)
    expect(calls[1]).toMatchObject({
      model: 'sol',
      instructions: solVerdictPrompt([a, b]).system,
      providerOptions: { openai: { reasoningEffort: 'low' } },
    })
    await vi.waitFor(() => expect(logged).toHaveLength(1))
    expect(logged[0]).toMatchObject({
      model: 'gpt-6.2-sol',
      fallback: expect.stringContaining('Overloaded'),
    })
  })

  it('starts afresh when Opus fails partway', async () => {
    answering(failing(...writing(['Hálfskrifað'])))
    const events = await finished()
    expect(events[1]).toEqual({ type: 'restart' })
    expect(events.at(-1)).toMatchObject({
      verdict: { paragraphs: [words.join(' ')] },
    })
  })

  it('gives up when Sol fails too', async () => {
    const { calls } = answering(failing(), failing())
    expect(last(await finished())).toBe('error')
    expect(calls).toHaveLength(2)
  })

  // The page shows the words as they come and then swaps in the verdict, so
  // the two have to read the same
  it('sends the words as they are written, then the verdict they make', async () => {
    answering()
    const events = await finished()
    const sent = events.flatMap((event) =>
      event.type === 'text' ? [event.text] : [],
    )
    expect(sent).toHaveLength(words.length)
    expect(events.at(-1)).toEqual({
      type: 'verdict',
      verdict: { paragraphs: [sent.join('').trim()] },
    })
  })

  it('keeps only what the model that took over wrote', async () => {
    const { calls, logged } = answering({
      parts: [
        ...writing(['Hálfskrifað']),
        { type: 'custom', kind: 'anthropic.fallback' },
        ...writing(words),
      ],
      modelId: 'claude-opus-5-5',
    })
    const events = await finished()
    const restart = events.findIndex((event) => event.type === 'restart')
    expect(restart).toBe(1)
    expect(events.at(-1)).toMatchObject({
      verdict: { paragraphs: [words.join(' ')] },
    })
    expect(calls).toHaveLength(1)
    await vi.waitFor(() => expect(logged).toHaveLength(1))
    expect(logged[0]).toMatchObject({ model: 'claude-opus-5-5' })
  })

  // A refusal is the model's answer rather than a failure, and each call is paid
  it('gives up on an answer the model refused', async () => {
    const { calls, logged } = answering({ finish: 'content-filter' })
    expect(last(await finished())).toBe('error')
    expect(calls).toHaveLength(1)
    await vi.waitFor(() => expect(logged).toHaveLength(1))
    expect(logged[0]).toMatchObject({
      error: expect.stringContaining('CONTENT-FILTER'),
    })
  })

  it('does not ask again for an answer cut off for another reason', async () => {
    const { calls } = answering({ finish: 'length' })
    expect(last(await finished())).toBe('error')
    expect(calls).toHaveLength(1)
  })

  it('keeps no verdict far shorter than the one asked for', async () => {
    answering({ parts: writing(words.slice(0, 10)) })
    expect(last(await finished())).toBe('error')
  })
})
