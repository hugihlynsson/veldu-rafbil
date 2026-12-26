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

// For when storage throws, so a card still reads as sent while the tab is open
const sentHere = new Map<string, SentFeedback>()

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
export const readSentFeedback = (id: string): SentFeedback | undefined =>
  sentHere.get(id) ?? readAllSent()[id]

export const markFeedbackSent = (id: string, sent: SentFeedback): void => {
  edits.delete(id)
  sentHere.set(id, sent)
  try {
    localStorage.setItem(
      SENT_KEY,
      JSON.stringify({ ...readAllSent(), [id]: sent }),
    )
  } catch {}
}

/** Goes with the conversation its drafts are in */
export const clearFeedback = (): void => {
  edits.clear()
  sentHere.clear()
  try {
    localStorage.removeItem(SENT_KEY)
  } catch {}
}
