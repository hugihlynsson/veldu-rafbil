import { google, type GoogleLanguageModelOptions } from '@ai-sdk/google'
import { openai, type OpenAIResponsesProviderOptions } from '@ai-sdk/openai'
import { getMessageText } from '@/modules/chat/message'
import { chatRateLimit } from '@/modules/rateLimit'
import {
  deployment,
  invalidBody,
  logAfterResponse,
  readGuardedBody,
} from '../publicEndpoint'
import { parseChatRequest, parseConversationId, streamChat } from './chat'
import { carPage, chatLogEvent, questionSource, type ChatOutcome } from './log'
import {
  advisorEffort,
  advisorModel,
  fallbackModel,
} from '@/modules/chat/model'
import { withFallback } from './fallback'

// One value in every route here, see maxDuration.test.ts
export const maxDuration = 120

export async function POST(req: Request) {
  const startedAt = performance.now()
  const elapsed = () => Math.round(performance.now() - startedAt)

  const read = await readGuardedBody(req, chatRateLimit)
  if (read instanceof Response) return read

  const messages = await parseChatRequest(read.body)
  if (!messages) return invalidBody()

  const turn = {
    timestamp: new Date().toISOString(),
    conversationId: parseConversationId(read.body),
    userMessage: getMessageText(messages.at(-1)),
    source: questionSource(messages),
    carPage: carPage(messages),
    messageCount: messages.length,
    model: advisorModel,
    ...deployment(),
  }

  // Kept by the answer's callbacks for the log, which is built as the
  // response closes: the answer ending or the visitor leaving. The first to
  // arrive wins, as an error can still be followed by a finish.
  let outcome: ChatOutcome | undefined
  let firstTextMs: number | undefined
  let fallback: unknown

  logAfterResponse(() =>
    chatLogEvent(
      turn,
      outcome,
      { firstTextMs, durationMs: elapsed() },
      fallback,
    ),
  )

  try {
    return await streamChat({
      model: withFallback(
        openai(advisorModel),
        google(fallbackModel),
        (error) => {
          console.error(
            `${advisorModel} failed, ${fallbackModel} answers:`,
            error,
          )
          fallback ??= error
        },
      ),
      messages,
      providerOptions: {
        // Every answer waits on the thinking before its first visible token
        openai: {
          reasoningEffort: advisorEffort,
        } satisfies OpenAIResponsesProviderOptions,
        google: {
          thinkingConfig: { thinkingLevel: 'low' },
        } satisfies GoogleLanguageModelOptions,
      },
      onFinish: (finish) => {
        outcome ??= { finish }
      },
      onError: (error) => {
        console.error('Chat answer failed:', error)
        outcome ??= { error }
      },
      onFirstText: () => {
        firstTextMs = elapsed()
      },
    })
  } catch (error) {
    outcome ??= { error }
    throw error
  }
}
