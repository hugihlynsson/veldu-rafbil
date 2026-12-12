// Apart from the message schema so the chat bar can read it without zod

import type { ChatMessage } from './message'

// Few logged conversations are picked up again after two weeks
export const MAX_STORED_DAYS = 30

const DAY_MS = 24 * 60 * 60 * 1000

// A clock put right just after a write leaves the time a little ahead; one
// far ahead was wrong when written, and would keep the chat for as long again
const CLOCK_SLACK_MS = DAY_MS

// A history stored before chats were stamped, in the release of 12 December
// 2026, has no time on it. It counts as stored that day, so it gets the same
// window as any other. None is left past 11 January, and this can go then.
export const UNSTAMPED_SAVED_AT = Date.UTC(2026, 11, 12)

/** Whether a conversation last changed at `savedAt` is still kept */
export const isStoredChatFresh = (
  savedAt: string | null,
  now: number,
): boolean => {
  const age = now - (savedAt === null ? UNSTAMPED_SAVED_AT : Number(savedAt))
  return age > -CLOCK_SLACK_MS && age < MAX_STORED_DAYS * DAY_MS
}

type Part = ChatMessage['parts'][number]

// Follow-ups written into an answer's text, before they moved to its metadata
const holdsFollowUpMarkers = (message: ChatMessage): boolean =>
  message.role === 'assistant' &&
  !message.metadata &&
  message.parts.some(
    (part) => part.type === 'text' && part.text.includes('[q:'),
  )

// A car-details call by page, before the tool took a car. The route refuses one.
const isCallByUrl = (part: Part): boolean =>
  part.type === 'tool-fetchCarDetails' &&
  'input' in part &&
  typeof part.input === 'object' &&
  part.input !== null &&
  'url' in part.input

/**
 * Whether a history holds nothing in a shape the chat no longer reads. Only
 * one with no time on it can, and one that does is dropped rather than shown
 * with its markers or refused with its next question.
 */
export const readsAsCurrent = (messages: ReadonlyArray<ChatMessage>): boolean =>
  messages.every(
    (message) =>
      !holdsFollowUpMarkers(message) && !message.parts.some(isCallByUrl),
  )
