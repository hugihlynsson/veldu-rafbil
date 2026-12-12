import { describe, expect, it } from 'vitest'

import { isStoredChatFresh, MAX_STORED_DAYS } from './storedChat'

const now = Date.UTC(2026, 11, 12)
const daysAgo = (days: number) => String(now - days * 24 * 60 * 60 * 1000)

describe('isStoredChatFresh', () => {
  it('keeps a conversation written within the window', () => {
    expect(isStoredChatFresh(daysAgo(0), now)).toBe(true)
    expect(isStoredChatFresh(daysAgo(MAX_STORED_DAYS - 1), now)).toBe(true)
  })

  it('drops one left alone for the whole window', () => {
    expect(isStoredChatFresh(daysAgo(MAX_STORED_DAYS), now)).toBe(false)
  })

  it('drops one with no time on it', () => {
    expect(isStoredChatFresh(null, now)).toBe(false)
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
