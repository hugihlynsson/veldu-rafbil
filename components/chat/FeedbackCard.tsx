'use client'

import React, { useId, useState } from 'react'
import clsx from 'clsx'
import { trackEvent } from 'fathom-client'

import {
  Field,
  FilterSelect,
  inputClasses,
} from '@/components/filters/FilterField'
import {
  FEEDBACK_ENDPOINT,
  feedbackKinds,
  isFeedbackKind,
  MAX_FEEDBACK_LENGTH,
  type FeedbackDraft,
} from '@/modules/chat/feedback'
import { CONTACT_EMAIL } from '@/modules/contact'
import { getConversationId } from '@/utils/chatStorage'
import {
  keepFeedbackEdit,
  markFeedbackSent,
  readFeedbackEdit,
  readSentFeedback,
  type FeedbackFields,
} from '@/utils/feedbackStorage'
import { track } from '@/utils/track'

interface Props {
  draft: FeedbackDraft
  /** The newest draft. One before it shows only if it was sent. */
  isOpen: boolean
  /** The slugs of the cars on the page the feedback was given on */
  about?: string[]
  animate: boolean
}

type Status = 'editing' | 'sending' | 'invalid' | 'failed'

const mailtoOf = ({ kind, message }: FeedbackFields) =>
  `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Veldu Rafbíl: ${feedbackKinds[kind]}`)}&body=${encodeURIComponent(message)}`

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
  const [sent, setSent] = useState(() => readSentFeedback(draft.id))
  const [status, setStatus] = useState<Status>('editing')
  const [fields, setFields] = useState<FeedbackFields>(
    () =>
      readFeedbackEdit(draft.id) ?? {
        kind: draft.kind,
        message: draft.message,
        email: '',
      },
  )

  if (!sent && !isOpen) return null

  const card = clsx(
    'mx-5 mb-4 rounded-2xl bg-tile p-4 shadow-(--shadow-chip)',
    animate && 'animate-follow-up-in',
  )

  if (sent) {
    return (
      <output className={clsx(card, 'block')}>
        <span className="block text-sm font-semibold text-tint">
          Ábendingin er komin til skila
        </span>
        <span className="mt-1 block text-sm text-pretty text-stone">
          {sent.hasEmail
            ? 'Takk fyrir að láta vita! Hugi svarar þér í tölvupósti.'
            : 'Takk fyrir að láta vita!'}
        </span>
      </output>
    )
  }

  const change = (changed: Partial<FeedbackFields>) => {
    const next = { ...fields, ...changed }
    setFields(next)
    keepFeedbackEdit(draft.id, next)
    if (status !== 'sending') setStatus('editing')
  }

  const send = async () => {
    setStatus('sending')
    const message = fields.message.trim()
    const email = fields.email.trim()
    const conversationId = getConversationId()

    const response = await fetch(FEEDBACK_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        kind: fields.kind,
        message,
        ...(email && { email }),
        page: window.location.pathname + window.location.search,
        about,
        conversationId,
      }),
    }).catch(() => undefined)

    if (!response?.ok) {
      setStatus(response?.status === 400 ? 'invalid' : 'failed')
      return
    }

    const how = { hasEmail: email !== '' }
    markFeedbackSent(draft.id, how)
    setSent(how)
    trackEvent('Feedback sent')
    track({
      name: 'feedback_sent',
      kind: fields.kind,
      edited: message !== draft.message.trim() || fields.kind !== draft.kind,
      ...how,
      conversationId,
    })
  }

  const isSending = status === 'sending'

  return (
    <form
      aria-label="Ábending til Veldu Rafbíls"
      className={card}
      onSubmit={(event) => {
        event.preventDefault()
        if (!isSending) void send()
      }}
    >
      <fieldset
        disabled={isSending}
        // Scrolled to as they are focused, clear of the input over the panel
        className="m-0 flex min-w-0 flex-col gap-4 border-0 p-0 **:scroll-mb-28"
      >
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

        {(status === 'failed' || status === 'invalid') && (
          <p role="alert" className="m-0 text-sm text-pretty text-alarm">
            {status === 'invalid' ? (
              'Ekki tókst að senda. Er netfangið rétt skrifað?'
            ) : (
              <>
                Ekki tókst að senda. Reyndu aftur eða{' '}
                <a href={mailtoOf(fields)} className="font-medium text-alarm">
                  sendu tölvupóst
                </a>
                .
              </>
            )}
          </p>
        )}

        <div className="flex items-center justify-between gap-4">
          <p className="m-0 text-xs text-pretty text-stone">
            Slóð síðunnar og númer spjallsins fylgja með.
          </p>
          <button
            type="submit"
            className="shrink-0 cursor-pointer rounded-full bg-sky px-5 py-2.5 text-sm font-semibold text-on-sky transition-colors hover:bg-sky-hover disabled:cursor-default disabled:opacity-60"
          >
            {isSending ? 'Sendi…' : 'Senda'}
          </button>
        </div>
      </fieldset>
    </form>
  )
}

export default FeedbackCard
