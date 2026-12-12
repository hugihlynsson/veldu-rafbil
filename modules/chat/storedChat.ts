// Apart from the message schema so the chat bar can read it without zod

// No logged conversation has been picked up again past four weeks. A history
// stored by a version of the chat before this has no time on it, and goes too,
// so the shapes it was written in need no reading.
export const MAX_STORED_DAYS = 30

const DAY_MS = 24 * 60 * 60 * 1000

/** Whether a conversation last written at `savedAt` is still kept */
export const isStoredChatFresh = (
  savedAt: string | null,
  now: number,
): boolean => {
  const saved = Number(savedAt)
  return (
    savedAt !== null &&
    Number.isFinite(saved) &&
    now - saved < MAX_STORED_DAYS * DAY_MS
  )
}
