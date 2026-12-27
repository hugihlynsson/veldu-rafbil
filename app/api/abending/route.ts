import { feedbackBudget, feedbackRateLimit } from '@/modules/rateLimit'
import { invalidBody, rateLimited, readGuardedBody } from '../publicEndpoint'
import { parseFeedback, sendFeedback } from './feedback'

// One value in every route here, see maxDuration.test.ts
export const maxDuration = 120

const notSent = (status: 502 | 503) =>
  Response.json({ error: 'Not sent' }, { status })

/**
 * Feedback a visitor has read over and sent from the chat's card, passed on as
 * an email. Awaited rather than left for after the response, as the card
 * thanks them for it only once it has gone. The email is the only copy, so
 * what is logged about a failure never holds the words or the address.
 */
export async function POST(req: Request) {
  const read = await readGuardedBody(req, feedbackRateLimit)
  if (read instanceof Response) return read

  const feedback = parseFeedback(read.body)
  if (!feedback) return invalidBody()

  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) {
    console.error('Feedback not sent: RESEND_API_KEY is not set')
    return notSent(503)
  }

  const budget = feedbackBudget('all')
  if (!budget.ok) return rateLimited(budget)

  try {
    await sendFeedback(feedback, apiKey)
  } catch (error) {
    console.error('Feedback not sent:', error)
    return notSent(502)
  }
  return new Response(null, { status: 204 })
}
