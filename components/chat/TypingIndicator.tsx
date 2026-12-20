'use client'

import React, { useEffect, useState } from 'react'
import clsx from 'clsx'
import TypingDots from '@/components/TypingDots'
import useHeldActivity from '@/utils/useHeldActivity'
import useLeaveInPlace from '@/utils/useLeaveInPlace'

// As long as the fade out, `duration-300` below
const FADE_MS = 300

interface Props {
  /** No word of the answer has arrived yet */
  awaitingText: boolean
  /** What the answer is waiting on, from chat/activity, if anything */
  activity: string | null
  /** How much of the answer's text has arrived, which ends a held line */
  answerLength: number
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
  answerLength,
}) => {
  const { line, showing } = useHeldActivity(activity, answerLength)
  const visible = awaitingText || showing
  const ref = useLeaveInPlace<HTMLDivElement>(!visible)
  const [present, setPresent] = useState(visible)
  const [late, setLate] = useState(!awaitingText)
  if (visible && !present) {
    setPresent(true)
    setLate(!awaitingText)
  }
  useEffect(() => {
    if (visible) return
    const timer = setTimeout(() => setPresent(false), FADE_MS)
    return () => clearTimeout(timer)
  }, [visible])

  if (!present) return null

  return (
    <div
      ref={ref}
      className={clsx(
        'mb-4 scroll-mt-5 px-5 flex items-center gap-2.5 min-w-0 transition-opacity duration-300',
        late ? 'animate-activity-in' : 'animate-message-in',
        !visible && 'opacity-0',
      )}
    >
      <TypingDots label={activity ?? 'Skrifar svar'} />
      {line && (
        // Keyed by its text, so each new activity comes in as its own line
        <span
          key={line}
          aria-hidden
          className={clsx(
            'animate-activity-in min-w-0 truncate text-sm text-stone transition-opacity duration-300',
            !showing && 'opacity-0',
          )}
        >
          {line}
        </span>
      )}
    </div>
  )
}

export default TypingIndicator
