import { google } from '@ai-sdk/google'
import { experimental_decide as decide } from 'ai'
import { z } from 'zod'

import { MAX_INTENT_LENGTH } from '@/modules/list/filterIntent'
import { filterSuggestionsRateLimit } from '@/modules/rateLimit'
import {
  deployment,
  invalidBody,
  logAfterResponse,
  readGuardedBody,
} from '../publicEndpoint'
import { suggestFilters, suggestionsModel, type AskModel } from './model'
import { suggestionsLogEvent } from './log'

// Someone who has typed on has no use for the answer, so it is not waited for
// long, and not asked twice
const TIMEOUT = 1_000

const model = process.env.GOOGLE_GENERATIVE_AI_API_KEY
  ? google.decisionModel(suggestionsModel)
  : undefined

const requestSchema = z.strictObject({
  text: z.string().trim().min(1).max(MAX_INTENT_LENGTH),
  id: z.uuid().optional(),
  supersedes: z.uuid().optional(),
})

export async function POST(req: Request) {
  const read = await readGuardedBody(req, filterSuggestionsRateLimit)
  if (read instanceof Response) return read

  const parsed = requestSchema.safeParse(read.body)
  if (!parsed.success) return invalidBody()

  const started = performance.now()
  let answered:
    | { answers: Record<string, unknown>; inputTokens?: number }
    | undefined
  const ask: AskModel | undefined =
    model &&
    ((request) =>
      decide({
        model,
        ...request,
        maxRetries: 0,
        abortSignal: AbortSignal.any([
          req.signal,
          AbortSignal.timeout(TIMEOUT),
        ]),
      })
        .then((result) => {
          answered = {
            answers: result.answers,
            inputTokens: result.usage.inputTokens,
          }
          return result
        })
        .catch((error) => {
          console.error('Filter suggestions model failed:', error)
          throw error
        }))

  const result = await suggestFilters(parsed.data.text, ask)
  const millis = Math.round(performance.now() - started)

  logAfterResponse(() =>
    suggestionsLogEvent({
      timestamp: new Date().toISOString(),
      text: parsed.data.text,
      id: parsed.data.id,
      supersedes: parsed.data.supersedes,
      result,
      answers: answered?.answers,
      inputTokens: answered?.inputTokens,
      millis,
      model: suggestionsModel,
      ...deployment(),
    }),
  )

  return Response.json(result)
}
