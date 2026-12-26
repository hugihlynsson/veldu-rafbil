import { useSyncExternalStore } from 'react'

import type { FeedbackKind } from '@/modules/chat/feedback'

/** What the visitor has on a draft's card */
export interface FeedbackFields {
  kind: FeedbackKind
  message: string
  email: string
}

const SENT_KEY = 'veldu-rafbil-feedback-sent'

// In memory only, so closing the chat halfway keeps what was typed, and an
// address is never left behind on the device
const edits = new Map<string, FeedbackFields>()

export const readFeedbackEdit = (id: string): FeedbackFields | undefined =>
  edits.get(id)

export const keepFeedbackEdit = (id: string, fields: FeedbackFields): void => {
  edits.set(id, fields)
}

export interface SentFeedback {
  /** Whether an address went with it, so whether there is a reply to expect */
  hasEmail: boolean
}

// For when storage throws, so a card still reads as sent while the tab is
// open, and so a card reads the same object every time it asks
const sentHere = new Map<string, SentFeedback>()

/** How sending a draft stands, short of it having been sent */
export type FeedbackProgress = 'sending' | 'invalid' | 'failed'

// Out here rather than in the card, as closing the chat unmounts it while
// what it sent is still on its way
const progress = new Map<string, FeedbackProgress>()
const listeners = new Set<() => void>()

const notify = () => listeners.forEach((listener) => listener())

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

const readAllSent = (): Record<string, SentFeedback> => {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(SENT_KEY) ?? '{}')
    return typeof stored === 'object' && stored !== null
      ? (stored as Record<string, SentFeedback>)
      : {}
  } catch {
    return {}
  }
}

/** How a draft was sent, or undefined while it has not been */
const readSentFeedback = (id: string): SentFeedback | undefined => {
  const known = sentHere.get(id) ?? readAllSent()[id]
  if (known) sentHere.set(id, known)
  return known
}

export const useSentFeedback = (id: string): SentFeedback | undefined =>
  useSyncExternalStore(
    subscribe,
    () => readSentFeedback(id),
    () => undefined,
  )

export const useFeedbackProgress = (id: string): FeedbackProgress | undefined =>
  useSyncExternalStore(
    subscribe,
    () => progress.get(id),
    () => undefined,
  )

export const setFeedbackProgress = (
  id: string,
  next: FeedbackProgress | undefined,
): void => {
  if (next) progress.set(id, next)
  else progress.delete(id)
  notify()
}

export const markFeedbackSent = (id: string, sent: SentFeedback): void => {
  edits.delete(id)
  progress.delete(id)
  sentHere.set(id, sent)
  try {
    localStorage.setItem(
      SENT_KEY,
      JSON.stringify({ ...readAllSent(), [id]: sent }),
    )
  } catch {}
  notify()
}

/** Goes with the conversation its drafts are in */
export const clearFeedback = (): void => {
  edits.clear()
  progress.clear()
  sentHere.clear()
  try {
    localStorage.removeItem(SENT_KEY)
  } catch {}
}
