import { afterEach, describe, expect, it, vi } from 'vitest'

import { MAX_INTENT_LENGTH } from '@/modules/list/filterIntent'

// The clients are built as the route loads, so each test loads it afresh with
// the keys it means: a key in the shell running the tests must not be spent
const loadPost = async (key: string) => {
  vi.resetModules()
  vi.stubEnv('GOOGLE_GENERATIVE_AI_API_KEY', key)
  vi.stubEnv('AXIOM_TOKEN', '')
  const { POST } = await import('./route')
  return (body: unknown, address = '10.1.0.1') =>
    POST(
      new Request('http://localhost/api/filter-suggestions', {
        method: 'POST',
        headers: { 'x-forwarded-for': address },
        body: typeof body === 'string' ? body : JSON.stringify(body),
      }),
    )
}

const readSent = (init?: RequestInit) => JSON.parse(init?.body as string)

interface SentQuestion {
  type: 'choice' | 'noul'
  criteria?: Record<string, string | null>
}

// What Google's Decisions API returns: an answer to every question, and a
// whole distribution for a choice
const answerAll =
  (picks: Record<string, Record<string, number>>) =>
  async (_url: string, init?: RequestInit) => {
    const questions: Record<string, SentQuestion> = readSent(init).questions
    const answers = Object.fromEntries(
      Object.entries(questions).map(([key, question]) => {
        if (question.type === 'noul') return [key, { type: 'noul', noul: 0.1 }]
        const options = Object.keys(question.criteria ?? {})
        const probabilities = Object.fromEntries(
          options.map((option) => [
            option,
            picks[key]?.[option] ?? (picks[key] || option !== 'none' ? 0 : 1),
          ]),
        )
        const choice = Object.entries(probabilities).sort(
          ([, a], [, b]) => b - a,
        )[0]![0]
        return [key, { type: 'choice', choice, probabilities }]
      }),
    )
    return Response.json({ answers, usage: { total_input_tokens: 500 } })
  }

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('POST /api/filter-suggestions', () => {
  it('answers from the text alone without a key', async () => {
    const post = await loadPost('')
    const response = await post({ text: 'ódýr með 7 sætum' })
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({
      suggestions: [{ key: 'seats', value: 7, source: 'text', probability: 1 }],
      model: 'unavailable',
      asksAdvisor: false,
    })
  })

  it('refuses a body that is not one short text', async () => {
    const post = await loadPost('')
    const tooLong = 'a'.repeat(MAX_INTENT_LENGTH + 1)
    for (const body of [
      'not json',
      {},
      { text: '' },
      { text: '   ' },
      { text: tooLong },
      { text: 7 },
      { text: 'ódýr', questions: {} },
      { text: 'ódýr', id: 'not-a-uuid' },
    ]) {
      expect((await post(body)).status).toBe(400)
    }
  })

  it('takes the ids that join a request to the one it superseded', async () => {
    const post = await loadPost('')
    const response = await post({
      text: 'ódýr',
      id: '6f1c8a52-3e0b-4d5e-9a57-0f2b6c1d9e44',
      supersedes: '0b8d2f6e-71a4-4c3b-8e5d-2a9f4c6b1d07',
    })
    expect(response.status).toBe(200)
  })

  it('refuses a caller past sixty a minute', async () => {
    const post = await loadPost('')
    const statuses = []
    for (let i = 0; i < 61; i++) {
      statuses.push((await post({ text: 'rafbíll' })).status)
    }
    expect(statuses.slice(0, 60).every((status) => status === 200)).toBe(true)
    expect(statuses[60]).toBe(429)
    expect((await post({ text: 'rafbíll' }, '10.1.0.2')).status).toBe(200)
  })
})

describe('POST /api/filter-suggestions with a key', () => {
  it('asks Gemini about what the text left open, and adds what it is sure of', async () => {
    const fetch = vi.fn(
      answerAll({ drive: { none: 0.1, all_wheel_drive: 0.9 } }),
    )
    vi.stubGlobal('fetch', fetch)
    const post = await loadPost('test-key')

    const response = await post({ text: '7 sæta fyrir veturinn' })
    const [url, init] = fetch.mock.calls[0]!
    const sent = readSent(init)

    expect(fetch).toHaveBeenCalledTimes(1)
    expect(url).toBe(
      'https://generativelanguage.googleapis.com/v1beta/decisions',
    )
    expect(sent.model).toBe('gemini-decision-2')
    expect(sent.input).toEqual([
      { type: 'text', text: '{"request":"7 sæta fyrir veturinn"}' },
    ])
    expect(Object.keys(sent.questions)).not.toContain('seats')
    expect(await response.json()).toEqual({
      suggestions: [
        { key: 'seats', value: 7, source: 'text', probability: 1 },
        { key: 'drive', value: ['AWD'], source: 'model', probability: 0.9 },
      ],
      model: 'answered',
      asksAdvisor: false,
    })
  })

  it('answers from the text, asking once, when Gemini fails', async () => {
    const fetch = vi.fn(async () => new Response('down', { status: 503 }))
    vi.stubGlobal('fetch', fetch)
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const post = await loadPost('test-key')

    const response = await post({ text: '7 sæta fyrir veturinn' })

    expect(fetch).toHaveBeenCalledTimes(1)
    expect(await response.json()).toEqual({
      suggestions: [{ key: 'seats', value: 7, source: 'text', probability: 1 }],
      model: 'failed',
      asksAdvisor: false,
    })
  })

  it('does not ask when the text says it all', async () => {
    const fetch = vi.fn()
    vi.stubGlobal('fetch', fetch)
    const post = await loadPost('test-key')

    await post({ text: '7 sæta undir 9 milljónum' })

    expect(fetch).not.toHaveBeenCalled()
  })
})
