'use client'

import React, { useEffect, useState } from 'react'
import clsx from 'clsx'
import TypingDots from '@/components/TypingDots'

// As long as the fade out, `duration-300` below
const FADE_MS = 300

interface Props {
  /** No word of the answer has arrived yet */
  awaitingText: boolean
  /** What the answer is waiting on, from chat/activity, if anything */
  activity: string | null
}

/**
 * The dots under an answer on its way, with what it is waiting on beside
 * them. Mounted for as long as the answer streams: it fades out rather than
 * vanish, and after the answer's first words it shows only for a call that
 * takes a moment, since most return at once.
 */
const TypingIndicator: React.FunctionComponent<Props> = ({
  awaitingText,
  activity,
}) => {
  const visible = awaitingText || activity !== null
  const [present, setPresent] = useState(visible)
  const [late, setLate] = useState(!awaitingText)
  if (visible && !present) {
    setPresent(true)
    setLate(!awaitingText)
  }
  // Held after the activity ends, so its line can fade out rather than vanish
  const [shown, setShown] = useState(activity)
  if (activity && activity !== shown) setShown(activity)

  useEffect(() => {
    if (visible) return
    const timer = setTimeout(() => setPresent(false), FADE_MS)
    return () => clearTimeout(timer)
  }, [visible])

  if (!present) return null

  return (
    <div
      className={clsx(
        'mb-4 scroll-mt-5 px-5 flex items-center gap-2.5 min-w-0 transition-opacity duration-300',
        late ? 'animate-activity-in' : 'animate-message-in',
        !visible && 'opacity-0',
      )}
    >
      <TypingDots label={activity ?? 'Skrifar svar'} />
      {shown && (
        // Keyed by its text, so each new activity comes in as its own line
        <span
          key={shown}
          aria-hidden
          className={clsx(
            'animate-activity-in min-w-0 truncate text-sm text-stone transition-opacity duration-300',
            !activity && 'opacity-0',
          )}
        >
          {shown}
        </span>
      )}
    </div>
  )
}

export default TypingIndicator
