// Apart from the message schema so the chat bar can read it without zod

// Few logged conversations are picked up again after two weeks. A history
// with no time on it is stale, so no older shape of a stored message needs
// reading.
export const MAX_STORED_DAYS = 30

const DAY_MS = 24 * 60 * 60 * 1000

// A clock put right just after a write leaves the time a little ahead; one
// far ahead was wrong when written, and would keep the chat for as long again
const CLOCK_SLACK_MS = DAY_MS

/** Whether a conversation last changed at `savedAt` is still kept */
export const isStoredChatFresh = (
  savedAt: string | null,
  now: number,
): boolean => {
  if (savedAt === null) return false
  const age = now - Number(savedAt)
  return age > -CLOCK_SLACK_MS && age < MAX_STORED_DAYS * DAY_MS
}
