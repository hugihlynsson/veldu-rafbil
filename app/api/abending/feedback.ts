import { createHash } from 'node:crypto'
import { z } from 'zod'

import {
  feedbackKinds,
  feedbackSubject,
  MAX_FEEDBACK_LENGTH,
  MAX_FEEDBACK_PAGE_LENGTH,
  MAX_FEEDBACK_TITLE_LENGTH,
  type FeedbackKind,
} from '@/modules/chat/feedback'
import { CONTACT_EMAIL } from '@/modules/contact'
import { MAX_COMPARED } from '@/modules/detail/comparison'
import { pagePath } from '@/modules/detail/paths'
import { resolveSlugs } from '@/modules/detail/slugs'
import { SITE_URL } from '@/modules/siteUrl'

// Fixed here and never read from a request, so the endpoint can only ever
// write to us. The same reason no receipt goes to the visitor's address.
const TO = CONTACT_EMAIL
// Resend sends only from a domain verified there
const FROM = `Veldu Rafbíl <abendingar@${new URL(SITE_URL).hostname}>`

const feedbackSchema = z.strictObject({
  kind: z.enum(Object.keys(feedbackKinds) as [FeedbackKind, ...FeedbackKind[]]),
  title: z.string().max(MAX_FEEDBACK_TITLE_LENGTH).optional(),
  message: z.string().trim().min(1).max(MAX_FEEDBACK_LENGTH),
  email: z.email().max(254).optional(),
  /** The path and query it was sent from */
  page: z
    .string()
    .max(MAX_FEEDBACK_PAGE_LENGTH)
    .regex(/^\/\S*$/),
  /** The slugs of the cars it was written about, looked up before use */
  about: z.array(z.string().min(1).max(100)).max(MAX_COMPARED).optional(),
  conversationId: z.uuid().optional(),
})

export type Feedback = z.output<typeof feedbackSchema>

export const parseFeedback = (body: unknown): Feedback | null =>
  feedbackSchema.safeParse(body).data ?? null

/** The email as Resend takes it: plain text, as a stranger wrote it */
export const feedbackEmail = (feedback: Feedback) => {
  const { kind, message, email, page, about = [], conversationId } = feedback
  const { cars, slugs } = resolveSlugs(about)
  const context = [
    email ? undefined : 'Ekkert netfang fylgdi, svo ekki er hægt að svara.',
    `Tegund: ${feedbackKinds[kind]}`,
    `Sent af: ${SITE_URL}${page}`,
    cars.length > 0 &&
      `Um: ${cars.map((car) => car.label).join(', ')} (${SITE_URL}${pagePath(slugs)})`,
    conversationId && `Spjall: ${conversationId}`,
  ].filter(Boolean)

  return {
    from: FROM,
    to: [TO],
    ...(email && { reply_to: email }),
    subject: feedbackSubject(feedback),
    text: `${message}\n\n--\n${context.join('\n')}\n`,
  }
}

/** Resolves once Resend has taken the email, and throws if it does not */
export const sendFeedback = async (
  feedback: Feedback,
  apiKey: string,
): Promise<void> => {
  const body = JSON.stringify(feedbackEmail(feedback))
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      // Sent again after a lost answer, the same words arrive once
      'Idempotency-Key': createHash('sha256').update(body).digest('hex'),
    },
    body,
    signal: AbortSignal.timeout(10_000),
  })
  if (!response.ok) {
    const reason = (await response.text()).slice(0, 500)
    throw new Error(`Resend answered ${response.status}: ${reason}`)
  }
}
