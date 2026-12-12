import { describe, expect, it } from 'vitest'

import type { ChatMessage } from './message'
import {
  isStoredChatFresh,
  MAX_STORED_DAYS,
  readsAsCurrent,
  UNSTAMPED_SAVED_AT,
} from './storedChat'

const DAY_MS = 24 * 60 * 60 * 1000
const now = UNSTAMPED_SAVED_AT + 3 * DAY_MS
const daysAgo = (days: number) => String(now - days * DAY_MS)

describe('isStoredChatFresh', () => {
  it('keeps a conversation written within the window', () => {
    expect(isStoredChatFresh(daysAgo(0), now)).toBe(true)
    expect(isStoredChatFresh(daysAgo(MAX_STORED_DAYS - 1), now)).toBe(true)
  })

  it('drops one left alone for the whole window', () => {
    expect(isStoredChatFresh(daysAgo(MAX_STORED_DAYS), now)).toBe(false)
  })

  it('gives one with no time on it the window from the release that stamps', () => {
    const windowEnd = UNSTAMPED_SAVED_AT + MAX_STORED_DAYS * DAY_MS
    expect(isStoredChatFresh(null, windowEnd - 1)).toBe(true)
    expect(isStoredChatFresh(null, windowEnd)).toBe(false)
  })

  it('keeps one a clock put right has left a little ahead', () => {
    expect(isStoredChatFresh(daysAgo(-0.5), now)).toBe(true)
  })

  it('drops one written by a clock far ahead', () => {
    expect(isStoredChatFresh(daysAgo(-365), now)).toBe(false)
  })

  it('drops one whose time does not read as a number', () => {
    expect(isStoredChatFresh('', now)).toBe(false)
    expect(isStoredChatFresh('yesterday', now)).toBe(false)
  })
})

describe('readsAsCurrent', () => {
  const question: ChatMessage = {
    id: 'q',
    role: 'user',
    parts: [{ type: 'text', text: 'Er hann dýr?' }],
  }
  const answer = (
    parts: ChatMessage['parts'],
    metadata?: ChatMessage['metadata'],
  ): ChatMessage => ({
    id: 'a',
    role: 'assistant',
    parts,
    ...(metadata && { metadata }),
  })
  const carDetailsCall = (input: object) =>
    ({
      type: 'tool-fetchCarDetails',
      toolCallId: 'c',
      state: 'output-available',
      input,
      output: { specifications: 'seats: 5' },
    }) as ChatMessage['parts'][number]

  it('reads a history as the chat stores one now', () => {
    expect(
      readsAsCurrent([
        question,
        answer(
          [
            carDetailsCall({ car: 'kia-ev3-long-range' }),
            { type: 'text', text: 'Nei.' },
          ],
          { followUps: ['Hvað fer hann langt?'] },
        ),
      ]),
    ).toBe(true)
  })

  it('reads an answer with no follow-ups, or a question naming a marker', () => {
    const asked: ChatMessage = {
      ...question,
      parts: [{ type: 'text', text: 'Hvað þýðir [q:x]?' }],
    }
    expect(
      readsAsCurrent([asked, answer([{ type: 'text', text: 'Nei.' }])]),
    ).toBe(true)
  })

  it('does not read follow-ups written into the text of an answer', () => {
    expect(
      readsAsCurrent([
        question,
        answer([{ type: 'text', text: 'Nei.\n[q:Hvað fer hann langt?]' }]),
      ]),
    ).toBe(false)
  })

  it('does not read a car-details call by page', () => {
    expect(
      readsAsCurrent([
        question,
        answer([carDetailsCall({ url: 'https://ev-database.org/car/1/X' })]),
      ]),
    ).toBe(false)
  })
})
