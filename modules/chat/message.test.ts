import { describe, expect, it } from 'vitest'

import {
  askedElsewhere,
  pagesStarted,
  isNewPage,
  sameCarSet,
  getFollowUps,
  getMessageText,
  groupIntoTurns,
  MAX_TAGGED_CARS,
  parseStoredMessages,
  validateChatMessages,
  withoutLastTurn,
  endsUnfinished,
  type ChatMessage,
} from './message'

const message = (parts: ChatMessage['parts']): ChatMessage => ({
  id: 'a-message',
  role: 'assistant',
  parts,
})

describe('getMessageText', () => {
  it('joins the text parts and leaves the rest out', () => {
    expect(
      getMessageText(
        message([
          { type: 'text', text: 'Fyrri hluti' },
          { type: 'step-start' },
          { type: 'text', text: 'seinni hluti' },
        ]),
      ),
    ).toBe('Fyrri hluti seinni hluti')
  })

  // The chat reads this before the first token, and on a tool call with no text
  it('reads a message with nothing to say as empty', () => {
    expect(getMessageText(message([]))).toBe('')
    expect(getMessageText(message([{ type: 'step-start' }]))).toBe('')
    expect(getMessageText(undefined)).toBe('')
  })
})

describe('getFollowUps', () => {
  it('reads the questions off an answer', () => {
    expect(
      getFollowUps({
        ...message([{ type: 'text', text: 'Svarið.' }]),
        metadata: { followUps: ['Hvað fer hann langt?'] },
      }),
    ).toEqual(['Hvað fer hann langt?'])
  })

  it('finds none on an answer without them, or on a question', () => {
    expect(getFollowUps(message([{ type: 'text', text: 'Svarið.' }]))).toEqual(
      [],
    )
    expect(
      getFollowUps({
        ...message([]),
        role: 'user',
        metadata: { followUps: ['x'] },
      }),
    ).toEqual([])
    expect(getFollowUps(undefined)).toEqual([])
  })
})

// The route and the stored history read metadata through this one validator
describe('validateChatMessages', () => {
  const withMetadata = (metadata: unknown) => [
    { ...message([{ type: 'text', text: 'Svarið.' }]), metadata },
  ]

  it.each<[string, unknown]>([
    ['follow-ups alone', { followUps: ['Er hann dýr?'] }],
    ['cars alone', { cars: ['car-kia-ev3-long-range'] }],
    ['both', { followUps: ['Er hann dýr?'], cars: ['car-byd-seal-base'] }],
  ])('takes an answer with %s', async (_label, metadata) => {
    expect(await validateChatMessages(withMetadata(metadata))).toEqual(
      withMetadata(metadata),
    )
  })

  it.each<[string, unknown]>([
    ['cars that are not a list', { cars: 'car-byd-seal-base' }],
    ['an empty list of cars', { cars: [] }],
    ['an empty car id', { cars: [''] }],
    ['a car id longer than any', { cars: ['a'.repeat(101)] }],
    [
      'more cars than an answer tags',
      { cars: Array.from({ length: MAX_TAGGED_CARS + 1 }, (_, i) => `c${i}`) },
    ],
  ])('refuses %s', async (_label, metadata) => {
    expect(await validateChatMessages(withMetadata(metadata))).toBeNull()
  })
})

describe('parseStoredMessages', () => {
  const question: ChatMessage = {
    id: 'q',
    role: 'user',
    parts: [{ type: 'text', text: 'Er hann dýr?' }],
  }

  it('reads back what was stored', async () => {
    const answer: ChatMessage = {
      ...message([{ type: 'text', text: 'Nei.' }]),
      metadata: {
        followUps: ['Hvað fer hann langt?'],
        cars: ['car-byd-seal-base'],
      },
    }
    const stored = JSON.stringify([question, answer])

    expect(await parseStoredMessages(stored)).toEqual([question, answer])
  })

  it('drops an answer that stopped while it was arriving', async () => {
    const cutShort = message([
      { type: 'text', text: 'Hann kostar', state: 'streaming' },
    ])

    expect(
      await parseStoredMessages(JSON.stringify([question, cutShort])),
    ).toEqual([])
  })

  it('drops a question stored without its answer', async () => {
    const answer = message([{ type: 'text', text: 'Nei.' }])
    const unanswered: ChatMessage = { ...question, id: 'q2' }

    expect(
      await parseStoredMessages(JSON.stringify([question, answer, unanswered])),
    ).toEqual([question, answer])
    expect(await parseStoredMessages(JSON.stringify([question]))).toEqual([])
  })

  it.each([
    ['not JSON', '{'],
    ['not a list', '{"id":"q"}'],
    ['a message without parts', '[{"id":"q","role":"user"}]'],
  ])('reads %s as no history', async (_label, stored) => {
    expect(await parseStoredMessages(stored)).toEqual([])
  })
})

describe('groupIntoTurns', () => {
  const at = (id: string, role: ChatMessage['role']): ChatMessage => ({
    id,
    role,
    parts: [{ type: 'text', text: id }],
  })

  it('starts a turn at every question', () => {
    const turns = groupIntoTurns([
      at('q1', 'user'),
      at('a1', 'assistant'),
      at('q2', 'user'),
      at('a2', 'assistant'),
      at('a2b', 'assistant'),
    ])
    expect(turns.map((turn) => turn.map((m) => m.id))).toEqual([
      ['q1', 'a1'],
      ['q2', 'a2', 'a2b'],
    ])
  })

  it('keeps what comes before the first question as its own turn', () => {
    const turns = groupIntoTurns([at('a0', 'assistant'), at('q1', 'user')])
    expect(turns.map((turn) => turn.map((m) => m.id))).toEqual([['a0'], ['q1']])
  })

  it('has no turns without messages', () => {
    expect(groupIntoTurns([])).toEqual([])
  })
})

describe('pagesStarted', () => {
  const question = (id: string, about?: string[]): ChatMessage => ({
    id,
    role: 'user',
    parts: [{ type: 'text', text: id }],
    ...(about && { metadata: { about } }),
  })
  const reply = (id: string): ChatMessage => ({
    id,
    role: 'assistant',
    parts: [{ type: 'text', text: id }],
  })

  it("marks the first question asked on a car's page", () => {
    expect(
      pagesStarted([
        question('list'),
        reply('a'),
        question('first', ['kia']),
        reply('b'),
        question('again', ['kia']),
      ]),
    ).toEqual(new Map([['first', ['kia']]]))
  })

  it('marks it again on another page', () => {
    expect([
      ...pagesStarted([
        question('first', ['kia']),
        question('next', ['tesla']),
      ]).keys(),
    ]).toEqual(['first', 'next'])
  })

  it('marks a page come back to after a question on the list', () => {
    expect([
      ...pagesStarted([
        question('first', ['kia']),
        question('list'),
        question('back', ['kia']),
      ]).keys(),
    ]).toEqual(['first', 'back'])
  })

  it('marks a comparison, and again once its cars change', () => {
    expect([
      ...pagesStarted([
        question('first', ['kia', 'tesla']),
        question('again', ['tesla', 'kia']),
        question('more', ['kia', 'tesla', 'skoda']),
      ]).keys(),
    ]).toEqual(['first', 'more'])
  })

  it('takes no more cars than a comparison holds', async () => {
    expect(
      await validateChatMessages([question('q', ['a', 'b', 'c', 'd', 'e'])]),
    ).toBeNull()
  })
})

describe('isNewPage', () => {
  const question = (about?: string[]): ChatMessage => ({
    id: 'q',
    role: 'user',
    parts: [{ type: 'text', text: 'q' }],
    ...(about && { metadata: { about } }),
  })

  it('is new on a page the last question was not asked on', () => {
    expect(isNewPage([question()], ['kia'])).toBe(true)
    expect(isNewPage([], ['kia'])).toBe(true)
    expect(isNewPage([question(['tesla'])], ['kia'])).toBe(true)
  })

  it('is not on the page the last question was asked on', () => {
    expect(isNewPage([question(['kia'])], ['kia'])).toBe(false)
  })

  it("is never off a car's page", () => {
    expect(isNewPage([question(['kia'])], undefined)).toBe(false)
  })
})

describe('askedElsewhere', () => {
  const asked = (about?: string[]): ChatMessage[] => [
    {
      id: 'q',
      role: 'user',
      parts: [{ type: 'text', text: 'q' }],
      ...(about && { metadata: { about } }),
    },
  ]

  it('is not where the last question was asked', () => {
    expect(askedElsewhere(asked(), undefined)).toBe(false)
    expect(askedElsewhere(asked(['a']), ['a'])).toBe(false)
    expect(askedElsewhere(asked(['a', 'b']), ['b', 'a'])).toBe(false)
  })

  it('is on another page than the last question', () => {
    expect(askedElsewhere(asked(), ['a'])).toBe(true)
    expect(askedElsewhere(asked(['a']), undefined)).toBe(true)
    expect(askedElsewhere(asked(['a']), ['b'])).toBe(true)
  })

  it('is nowhere before anything is asked', () => {
    expect(askedElsewhere([], ['a'])).toBe(false)
  })
})

describe('sameCarSet', () => {
  it('reads the cars in any order', () => {
    expect(sameCarSet(['a', 'b'], ['b', 'a'])).toBe(true)
    expect(sameCarSet(['a', 'b'], ['a', 'c'])).toBe(false)
  })
})

describe('withoutLastTurn', () => {
  const ask = (id: string): ChatMessage => ({
    id,
    role: 'user',
    parts: [{ type: 'text', text: 'Hvað kostar hann?' }],
  })
  const reply = (id: string): ChatMessage => ({
    ...message([{ type: 'text', text: 'Of mikið.' }]),
    id,
  })

  it('cuts from the last question on', () => {
    expect(withoutLastTurn([ask('q1'), reply('a1'), ask('q2')])).toEqual([
      ask('q1'),
      reply('a1'),
    ])
    expect(
      withoutLastTurn([ask('q1'), reply('a1'), ask('q2'), reply('a2')]),
    ).toEqual([ask('q1'), reply('a1')])
  })

  it('leaves a history with no question alone', () => {
    expect(withoutLastTurn([reply('a1')])).toEqual([reply('a1')])
  })
})

describe('endsUnfinished', () => {
  const question: ChatMessage = {
    id: 'q',
    role: 'user',
    parts: [{ type: 'text', text: 'Er hann dýr?' }],
  }

  it('is false for a finished answer, and for no history', () => {
    expect(
      endsUnfinished([
        question,
        message([{ type: 'text', text: 'Nei.', state: 'done' }]),
      ]),
    ).toBe(false)
    expect(
      endsUnfinished([question, message([{ type: 'text', text: 'Nei.' }])]),
    ).toBe(false)
    expect(endsUnfinished([])).toBe(false)
  })

  it('is true for a question with no answer, or one with no text', () => {
    expect(endsUnfinished([question])).toBe(true)
    expect(endsUnfinished([question, message([{ type: 'step-start' }])])).toBe(
      true,
    )
  })

  it('is false for a feedback draft with no text, which has its card', () => {
    const draft = message([
      {
        type: 'tool-draftFeedback',
        toolCallId: 'c1',
        state: 'output-available',
        input: { kind: 'idea', message: 'Meira um hleðslu.' },
        output: {},
      },
    ])
    expect(endsUnfinished([question, draft])).toBe(false)
  })

  it('is true for text that stopped while arriving', () => {
    expect(
      endsUnfinished([
        question,
        message([{ type: 'text', text: 'Hann', state: 'streaming' }]),
      ]),
    ).toBe(true)
  })
})
