import { wrapLanguageModel, type LanguageModelMiddleware } from 'ai'

type WrapStream = NonNullable<LanguageModelMiddleware['wrapStream']>
type Model = Parameters<WrapStream>[0]['model']
type StreamResult = Awaited<ReturnType<WrapStream>>
type StreamPart =
  StreamResult['stream'] extends ReadableStream<infer Part> ? Part : never

// Parts that reach the reader, after which another model can no longer start
// afresh without the answer changing under them. Reasoning is not shown.
const shown = new Set<StreamPart['type']>([
  'text-start',
  'text-delta',
  'tool-input-start',
  'tool-call',
])

class FailedBeforeAnswer extends Error {}

/**
 * The first part of a stream that is shown, with everything before it, or a
 * throw if the stream fails first
 */
const untilShown = async (
  reader: ReadableStreamDefaultReader<StreamPart>,
): Promise<StreamPart[]> => {
  const held: StreamPart[] = []
  for (;;) {
    const { done, value } = await reader.read()
    if (done) return held
    if (value.type === 'error') {
      throw new FailedBeforeAnswer(String(value.error), { cause: value.error })
    }
    held.push(value)
    if (shown.has(value.type)) return held
  }
}

/**
 * The primary model, with each step it fails before anything of it is shown
 * asked of the fallback instead: a provider that is down or overloaded costs
 * the reader a second's wait rather than the answer. Once a step has shown
 * something it is the primary's to finish, failure included. Each provider
 * reads only its own providerOptions, so a step carries both.
 */
export const withFallback = (
  primary: Model,
  fallback: Model,
  onFallback: (error: unknown) => void,
): Model =>
  wrapLanguageModel({
    model: primary,
    middleware: {
      specificationVersion: 'v4',
      wrapStream: async ({ doStream, params }) => {
        const toFallback = (error: unknown) => {
          // A visitor who left is not a provider failing
          if (params.abortSignal?.aborted) throw error
          onFallback(error instanceof FailedBeforeAnswer ? error.cause : error)
          return fallback.doStream(params)
        }

        let result: StreamResult
        try {
          result = await doStream()
        } catch (error) {
          return toFallback(error)
        }

        const reader = result.stream.getReader()
        let held: StreamPart[]
        try {
          held = await untilShown(reader)
        } catch (error) {
          void reader.cancel().catch(() => {})
          return toFallback(error)
        }

        return {
          ...result,
          stream: new ReadableStream<StreamPart>({
            start: (controller) => {
              for (const part of held) controller.enqueue(part)
            },
            pull: async (controller) => {
              const { done, value } = await reader.read()
              if (done) controller.close()
              else controller.enqueue(value)
            },
            cancel: (reason) => reader.cancel(reason),
          }),
        }
      },
    },
  })
