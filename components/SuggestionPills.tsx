import React, { useState } from 'react'
import clsx from 'clsx'

import { arrive, depart, type Presence } from '@/modules/presence'
import useFlip from '@/utils/useFlip'
import useShrinkwrap from '@/utils/useShrinkwrap'

export interface Pill {
  key: string
  content: React.ReactNode
  ariaLabel?: string
  onClick: () => void
  /** Seconds before it rises in, so a stack can come in from the input up */
  enterDelay?: number
}

interface Props {
  label: string
  pills: Pill[]
}

/**
 * The stack of pills above the chat input. A pill that goes plays its exit
 * where it stood, and the rest slide to their new places rather than jump.
 */
export default function SuggestionPills({ label, pills }: Props) {
  const [rendered, setRendered] = useState<Presence<Pill>[]>([])
  const [shownKeys, setShownKeys] = useState('')
  const track = useFlip()

  // Keyed on the set alone: the pills are new objects every render, and a
  // pill's own text is read from them below rather than from this state
  const keys = pills.map(({ key }) => key).join('\n')
  if (keys !== shownKeys) {
    setShownKeys(keys)
    setRendered((current) => arrive(current, pills))
  }

  const current = new Map(pills.map((pill) => [pill.key, pill]))
  const shown = rendered.map(({ key, item, leaving }) => ({
    pill: (!leaving && current.get(key)) || item,
    leaving,
  }))

  if (!shown.length) return null

  return (
    <fieldset
      aria-label={label}
      // Centred rather than stretched, so a pill keeps its own width and place
      // when a longer one arrives
      className="pointer-events-auto m-0 flex min-w-0 flex-col items-center gap-2 border-0 p-0"
    >
      {shown.map(({ pill, leaving }) => (
        <PillButton
          key={pill.key}
          ref={track(pill.key)}
          pill={pill}
          leaving={leaving}
          onLeft={() => setRendered((current) => depart(current, pill.key))}
        />
      ))}
    </fieldset>
  )
}

const PillButton: React.FunctionComponent<{
  ref: React.RefCallback<HTMLElement>
  pill: Pill
  leaving: boolean
  onLeft: () => void
}> = ({ ref, pill, leaving, onLeft }) => {
  // A question wraps to even lines, as the user's own bubble does; a pill
  // built of more than text keeps to its one line
  const text = typeof pill.content === 'string' ? pill.content : undefined
  const shrinkwrapRef = useShrinkwrap<HTMLButtonElement>(text)

  return (
    <button
      ref={(element) => {
        shrinkwrapRef.current = element
        return ref(element)
      }}
      type="button"
      aria-label={pill.ariaLabel}
      // Out of reach while it goes, so a tap cannot land on one that has
      inert={leaving}
      className={clsx(
        // No wider than the widened input, which a follow-up of a dozen
        // words would otherwise outrun on a phone. A line's height held by
        // the minimum rather than the padding, so a second line adds less.
        'min-h-11.5 bg-raised/70 backdrop-blur-xl border border-edge rounded-2xl px-4 py-2 text-sm font-medium text-tint cursor-pointer transition duration-200 text-center shadow-(--shadow-chip)',
        // A pill built of more than text keeps to its one line, and so has
        // no width to wrap within
        text !== undefined
          ? 'max-w-[min(400px,90vw)] whitespace-pre-line wrap-break-word'
          : 'whitespace-nowrap',
        'hover:bg-raised/90 hover:text-tint hover:-translate-y-0.5 hover:shadow-(--shadow-chip-hover)',
        'active:translate-y-0',
        leaving ? 'pointer-events-none animate-pill-out' : 'animate-pill-in',
      )}
      style={
        leaving ? undefined : { animationDelay: `${pill.enterDelay ?? 0}s` }
      }
      // Keeps the input's blur from firing before the click lands;
      // Safari does not focus buttons on click
      onMouseDown={(event) => event.preventDefault()}
      onClick={pill.onClick}
      onAnimationEnd={(event) => {
        if (event.animationName === 'pill-out') onLeft()
      }}
    >
      {pill.content}
    </button>
  )
}
