'use client'

import React, { useId, useState } from 'react'
import clsx from 'clsx'
import { trackEvent } from 'fathom-client'

import {
  Field,
  FilterSelect,
  hintIdOf,
  inputClasses,
} from '@/components/filters/FilterField'
import {
  FEEDBACK_ENDPOINT,
  feedbackKinds,
  feedbackPage,
  feedbackSubject,
  isFeedbackKind,
  MAX_FEEDBACK_LENGTH,
  type FeedbackDraft,
} from '@/modules/chat/feedback'
import { CONTACT_EMAIL } from '@/modules/contact'
import { getConversationId } from '@/utils/chatStorage'
import {
  foldFeedback,
  keepFeedbackEdit,
  markFeedbackSent,
  readFeedbackEdit,
  setFeedbackProgress,
  useFeedbackFolded,
  useFeedbackProgress,
  useSentFeedback,
  type FeedbackFields,
} from '@/utils/feedbackStorage'
import { track } from '@/utils/track'

interface Props {
  draft: FeedbackDraft
  /** The newest draft. One before it starts folded away. */
  isOpen: boolean
  /** The slugs of the cars on the page the feedback was given on */
  about?: string[]
  animate: boolean
}

const mailtoOf = (
  { title }: FeedbackDraft,
  { kind, message }: FeedbackFields,
) =>
  `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(feedbackSubject({ kind, title }))}&body=${encodeURIComponent(message)}`

// The button that folds, unfolds or sends a card goes as it does, and the focus
// with it. What comes instead takes it, unless it has moved on elsewhere, and
// not a field, which would bring up a phone's keyboard.
const takeFocus = (element: HTMLElement | null) => {
  if (document.activeElement === document.body) element?.focus()
}

/**
 * Feedback the advisor drafted, for the visitor to read over, change and send.
 * It goes straight to the route and never back through the chat, so the
 * address stays out of what the model and the log are given.
 */
const FeedbackCard: React.FunctionComponent<Props> = ({
  draft,
  isOpen,
  about,
  animate,
}) => {
  const id = useId()
  const sent = useSentFeedback(draft.id)
  const progress = useFeedbackProgress(draft.id)
  const isFolded = useFeedbackFolded(draft.id) ?? !isOpen
  const [hasActed, setHasActed] = useState(false)
  const [fields, setFields] = useState<FeedbackFields>(
    () =>
      readFeedbackEdit(draft.id) ?? {
        kind: draft.kind,
        message: draft.message,
        email: '',
      },
  )

  const isSending = progress === 'sending'

  const card = clsx(
    'mx-5 mb-4 rounded-2xl bg-tile p-4 shadow-(--shadow-chip) outline-none',
    animate && 'animate-follow-up-in',
  )

  if (sent) {
    return (
      <output
        ref={hasActed ? takeFocus : undefined}
        tabIndex={-1}
        className={clsx(card, 'block')}
      >
        <span className="block text-sm font-semibold text-tint">
          Ábendingin er komin til skila
        </span>
        <span className="mt-1 block text-sm text-pretty text-stone">
          {sent.hasEmail
            ? 'Takk fyrir að láta vita! Við lesum allar ábendingar og svörum þér í tölvupósti eins fljótt og við getum.'
            : 'Takk fyrir að láta vita! Við lesum allar ábendingar.'}
        </span>
      </output>
    )
  }

  const fold = (folded: boolean) => {
    if (isSending) return
    setHasActed(true)
    foldFeedback(draft.id, folded)
  }

  if (isFolded) {
    return (
      <button
        ref={hasActed ? takeFocus : undefined}
        type="button"
        onClick={() => fold(false)}
        className="mx-5 mb-4 cursor-pointer self-start text-left text-sm font-medium text-stone underline"
      >
        Opna ábendingu sem var ekki send
      </button>
    )
  }

  // Held still while it sends rather than disabled, which would drop the focus
  const change = (changed: Partial<FeedbackFields>) => {
    if (isSending) return
    const next = { ...fields, ...changed }
    setFields(next)
    keepFeedbackEdit(draft.id, next)
    if (progress) setFeedbackProgress(draft.id, undefined)
  }

  const send = async () => {
    setHasActed(true)
    setFeedbackProgress(draft.id, 'sending')
    const message = fields.message.trim()
    const email = fields.email.trim()
    const conversationId = getConversationId()

    const response = await fetch(FEEDBACK_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        kind: fields.kind,
        title: draft.title,
        message,
        ...(email && { email }),
        page: feedbackPage(window.location.pathname, window.location.search),
        about,
        conversationId,
      }),
    }).catch(() => undefined)

    if (!response?.ok) {
      setFeedbackProgress(
        draft.id,
        response?.status === 400 && email ? 'invalid' : 'failed',
      )
      return
    }

    const how = { hasEmail: email !== '' }
    markFeedbackSent(draft.id, how)
    trackEvent('Feedback sent')
    track({
      name: 'feedback_sent',
      kind: fields.kind,
      edited: message !== draft.message.trim() || fields.kind !== draft.kind,
      ...how,
      conversationId,
    })
  }

  return (
    <form
      aria-label="Ábending til Veldu Rafbíls"
      ref={hasActed ? takeFocus : undefined}
      tabIndex={-1}
      className={card}
      onSubmit={(event) => {
        event.preventDefault()
        if (!isSending) void send()
      }}
    >
      <fieldset
        aria-busy={isSending}
        // Scrolled to as they are focused, clear of the input over the panel
        className="m-0 flex min-w-0 flex-col gap-4 border-0 p-0 **:scroll-mb-28"
      >
        {draft.title && (
          <p className="m-0 text-base font-semibold text-balance text-tint">
            {draft.title}
          </p>
        )}
        <FilterSelect
          id={`${id}-kind`}
          label="Um hvað er ábendingin?"
          options={Object.entries(feedbackKinds)}
          value={fields.kind}
          onChange={({ currentTarget: { value } }) => {
            if (isFeedbackKind(value)) change({ kind: value })
          }}
        />
        <Field id={`${id}-message`} label="Ábending">
          <textarea
            id={`${id}-message`}
            required
            maxLength={MAX_FEEDBACK_LENGTH}
            value={fields.message}
            onChange={({ currentTarget }) =>
              change({ message: currentTarget.value })
            }
            className={clsx(
              inputClasses,
              'field-sizing-content min-h-24 max-h-60 resize-none',
            )}
          />
        </Field>
        <Field id={`${id}-email`} label="Netfang" hint="Ef þú vilt fá svar">
          <input
            id={`${id}-email`}
            type="email"
            aria-describedby={hintIdOf(`${id}-email`)}
            autoComplete="email"
            maxLength={254}
            placeholder="nafn@netfang.is"
            value={fields.email}
            onChange={({ currentTarget }) =>
              change({ email: currentTarget.value })
            }
            className={inputClasses}
          />
        </Field>

        {(progress === 'failed' || progress === 'invalid') && (
          <p role="alert" className="m-0 text-sm text-pretty text-alarm">
            Ekki tókst að senda.{' '}
            {progress === 'invalid'
              ? 'Athugaðu hvort netfangið sé rétt eða'
              : 'Reyndu aftur eða'}{' '}
            sendu póst á{' '}
            <a
              href={mailtoOf(draft, fields)}
              className="font-medium text-alarm"
            >
              {CONTACT_EMAIL}
            </a>
            .
          </p>
        )}

        <p className="m-0 text-xs text-pretty text-stone">
          Slóð síðunnar og númer spjallsins fylgja með.
        </p>
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            aria-disabled={isSending}
            onClick={() => fold(true)}
            className="shrink-0 cursor-pointer rounded-full px-4 py-2.5 text-sm font-medium text-stone transition-colors hover:text-tint aria-disabled:cursor-default aria-disabled:opacity-60"
          >
            Hætta við
          </button>
          <button
            type="submit"
            disabled={!fields.message.trim()}
            aria-disabled={isSending}
            className="shrink-0 cursor-pointer rounded-full bg-sky px-5 py-2.5 text-sm font-semibold text-on-sky transition-colors hover:bg-sky-hover disabled:cursor-default disabled:opacity-60 aria-disabled:cursor-default aria-disabled:opacity-60"
          >
            {isSending ? 'Sendi…' : 'Senda'}
          </button>
        </div>
      </fieldset>
    </form>
  )
}

export default FeedbackCard
