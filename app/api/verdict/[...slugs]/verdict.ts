import {
  anthropic,
  type AnthropicLanguageModelOptions,
} from '@ai-sdk/anthropic'
import { openai, type OpenAIResponsesProviderOptions } from '@ai-sdk/openai'
import { streamText, type LanguageModelUsage } from 'ai'
import { createHash } from 'node:crypto'
import { unstable_cache } from 'next/cache'
import { after } from 'next/server'

import type { Car } from '@/modules/data/cars'
import { carSlug } from '@/modules/data/getCarId'
import { readVerdict } from '@/modules/detail/readVerdict'
import type { Verdict, VerdictEvent } from '@/modules/detail/verdictEvents'
import { readCarPage } from '@/app/api/chat/tools/fetchCarDetails'
import { deployment, logAfterResponse } from '@/app/api/publicEndpoint'
import { readEveryPage, verdictKeys } from './keep'
import {
  fableVerdictPrompt,
  solVerdictPrompt,
  verdictDetails,
  verdictPrompt,
} from './prompt'

class NotWritten extends Error {}

// A set of cars, whatever order the URL names them in, so any order of the
// same cars reads one verdict
const ordered = (cars: ReadonlyArray<Car>) =>
  cars.toSorted((a, b) => carSlug(a).localeCompare(carSlug(b)))

// Picked on Icelandic, cost and the wait, as whoever first opens a set of cars
// waits for every token. Dec 2026, twenty of the most-shown sets at low: Opus
// 5.6 showed its first words in 0.6 s and was done in 4 s, for $0.020 a verdict
// against GPT-6.2 Sol's $0.004, 0.7 s and 7.6 s, and Fable 5.2's $0.046. Its
// figures held and it takes a side where Sol was thinner, and with the rule in
// prompt.ts it never addressed the reader. Sonnet 5.6 cost $0.013, but reasoned
// for 2.7 s before a word and opened most verdicts alike. Miðeind's leaderboard
// has Opus at 85.7, Sonnet at 85.2, Sol at 79.6 and Fable at 86.5. Re-run
// scripts/eval-verdict-models.ts against the verdicts production keeps before
// changing it, and say here what it found.
// https://huggingface.co/spaces/mideind/icelandic-llm-leaderboard
const verdictModel = 'claude-opus-5-6'
const verdictEffort = 'low'

// Writes the verdict when Anthropic fails, so it is another provider's
const solModel = 'gpt-6.2-sol'
const solEffort = 'low'

// Wrote every verdict kept before Sol
const fableModel = 'claude-fable-5-2'
const fableEffort = 'low'

/**
 * Everything the model is given, hashed: a verdict lasts as long as the
 * figures, prompt and model it was written from, through any number
 * of deploys that change none of them, and no longer
 */
const hashOf = (
  model: string,
  effort: string,
  { system, prompt }: { system: string; prompt: string },
) =>
  createHash('sha256')
    .update(`${model} ${effort}\n${system}\n${prompt}`)
    .digest('hex')

const keyOf = (cars: ReadonlyArray<Car>): string =>
  hashOf(verdictModel, verdictEffort, verdictPrompt(ordered(cars)))

const solKeyOf = (cars: ReadonlyArray<Car>): string =>
  hashOf(solModel, solEffort, solVerdictPrompt(ordered(cars)))

const fableKeyOf = (cars: ReadonlyArray<Car>): string =>
  hashOf(fableModel, fableEffort, fableVerdictPrompt(ordered(cars)))

// Whose kept verdicts are shown, the first found. Take a model's key out to
// have Opus write each of its sets afresh, the next time someone opens it.
const shownKeys = [keyOf, solKeyOf, fableKeyOf]

/**
 * The verdict kept under a key, or `written` kept there when there is none.
 * Without `written` a miss throws, and nothing is kept.
 */
const kept = (key: string, written?: Verdict): Promise<Verdict> => {
  const keep = async () => {
    if (!written) throw new NotWritten()
    return written
  }
  // unstable_cache keys on its callback's source as compiled, which is not the
  // same in every bundle: the page's, which never keeps a verdict, minified
  // this to a bare throw and so read under a key nothing ever wrote to
  keep.toString = () => 'verdict'
  return unstable_cache(keep, ['verdict', key])()
}

const peek = async (key: string): Promise<Verdict | null> => {
  try {
    return await kept(key)
  } catch (error) {
    if (!(error instanceof NotWritten)) {
      console.error('Reading a verdict failed:', error)
    }
    return null
  }
}

/** The verdict if one is written, without writing one */
export const peekVerdict = async (
  compared: ReadonlyArray<Car>,
): Promise<Verdict | null> => {
  const keys = shownKeys.flatMap((keyFor) => {
    const { whole, partial } = verdictKeys(keyFor(compared))
    return [whole, partial]
  })
  const found = await Promise.all(keys.map(peek))
  return found.find((verdict) => verdict !== null) ?? null
}

// The prompts ask for some 120 words: far fewer is an answer that stopped
const MIN_WORDS = 45

const wordCount = ({ paragraphs }: Verdict) =>
  paragraphs.join(' ').split(/\s+/).length

// Long enough to read four pages and think; short of the function's own limit
const TIMEOUT_MS = 100_000

interface Usage {
  total?: LanguageModelUsage
  lookups: number
  /** Whether every page was read, which decides how long it is kept */
  readEveryPage?: boolean
  /** The model that answered, another Claude model after a refusal */
  model?: string
  /** Why Opus did not write it, when Sol did */
  fallback?: string
}

class ModelFailed extends Error {}

type Writer = Pick<
  Parameters<typeof streamText>[0],
  'model' | 'providerOptions'
> & { system: string; prompt: string }

const write = async (
  unordered: ReadonlyArray<Car>,
  emit: (event: VerdictEvent) => void,
  usage: Usage,
): Promise<Verdict> => {
  const compared = ordered(unordered)
  const abortSignal = AbortSignal.timeout(TIMEOUT_MS)

  // Read here rather than left to the model as a tool: every car's page is
  // wanted, and each call it made was another turn of thinking, one at a time
  const pages = await Promise.all(
    compared.map(async (car) =>
      car.evDatabaseUrl
        ? { car, ...(await readCarPage(car.evDatabaseUrl)) }
        : { car },
    ),
  )
  const read = new Set(
    pages.flatMap((page) =>
      'found' in page && page.found ? page.car.label : [],
    ),
  )
  usage.lookups = pages.filter((page) => page.car.evDatabaseUrl).length
  usage.readEveryPage = readEveryPage(compared, read)

  const opus: Writer = {
    ...verdictPrompt(compared),
    model: anthropic(verdictModel),
    providerOptions: {
      anthropic: {
        effort: verdictEffort,
        // A refusal is answered by another Claude model within the same call
        fallbacks: 'default',
      } satisfies AnthropicLanguageModelOptions,
    },
  }
  const sol: Writer = {
    ...solVerdictPrompt(compared),
    model: openai(solModel),
    providerOptions: {
      openai: {
        reasoningEffort: solEffort,
      } satisfies OpenAIResponsesProviderOptions,
    },
  }

  let sent = false
  const ask = async ({ model, providerOptions, system, prompt }: Writer) => {
    const result = streamText({
      model,
      instructions: system,
      prompt: `${prompt}\n\n${verdictDetails(pages)}`,
      providerOptions,
      maxOutputTokens: 16_384,
      abortSignal,
    })

    // A model that takes over from one that declined writes the verdict
    // afresh, so it is read from the words since the last one took over
    let text = ''
    try {
      for await (const part of result.stream) {
        if (part.type === 'text-delta') {
          text += part.text
          sent = true
          emit({ type: 'text', text: part.text })
        } else if (
          part.type === 'custom' &&
          part.kind === 'anthropic.fallback'
        ) {
          text = ''
          emit({ type: 'restart' })
        } else if (part.type === 'error') {
          throw part.error
        }
      }
      usage.total = await result.usage
      usage.model = (await result.finalStep).response.modelId
    } catch (error) {
      // Out of time, there is none left to ask another
      if (abortSignal.aborted) throw error
      throw new ModelFailed(String(error), { cause: error })
    }
    return { result, text }
  }

  let answer: Awaited<ReturnType<typeof ask>>
  try {
    answer = await ask(opus)
  } catch (error) {
    if (!(error instanceof ModelFailed)) throw error
    console.error('Opus failed to write a verdict, Sol writes it:', error)
    usage.fallback = error.message
    if (sent) emit({ type: 'restart' })
    answer = await ask(sol)
  }
  const { result, text } = answer

  // Thrown rather than returned, as whatever is returned is kept: an answer
  // cut off by its token limit, an interruption or a refusal every model in
  // the fallbacks gave would be kept half written
  const finishReason = await result.finishReason
  if (finishReason !== 'stop') {
    const raw = await result.rawFinishReason
    throw new Error(`The verdict ended with ${finishReason} (${raw})`)
  }
  const verdict = readVerdict(text)
  if (!verdict || wordCount(verdict) < MIN_WORDS) {
    throw new Error('The model gave too short a verdict')
  }
  return verdict
}

interface Job {
  events: VerdictEvent[]
  listeners: Set<(event: VerdictEvent) => void>
}

// A link shared to a group is opened by several at once: those who arrive
// while it is being written watch the same answer rather than buy another
const jobs = new Map<string, Job>()

/**
 * The verdict being written for these cars, joined if one is under way here.
 * It runs to the end even when the visitor leaves, so what it cost is kept.
 */
export const writeVerdict = (compared: ReadonlyArray<Car>): Job => {
  const id = keyOf(compared)
  const running = jobs.get(id)
  if (running) return running

  const job: Job = { events: [], listeners: new Set() }
  const emit = (event: VerdictEvent) => {
    job.events.push(event)
    for (const listener of job.listeners) listener(event)
  }
  jobs.set(id, job)

  const startedAt = performance.now()
  const usage: Usage = { lookups: 0 }
  let failure: string | undefined
  const done = write(compared, emit, usage)
    .then((verdict) => {
      // Under the key of whoever wrote it, so Sol's go with the rest of Sol's
      const keys = verdictKeys(usage.fallback ? solKeyOf(compared) : id)
      return kept(usage.readEveryPage ? keys.whole : keys.partial, verdict)
    })
    .then((verdict) => emit({ type: 'verdict', verdict }))
    .catch((error) => {
      console.error('Writing a verdict failed:', error)
      failure = String(error)
      emit({ type: 'error' })
    })
    .finally(() => jobs.delete(id))

  after(done)
  logAfterResponse(async () => {
    await done
    return {
      type: 'verdict',
      timestamp: new Date().toISOString(),
      cars: ordered(compared).map(carSlug),
      error: failure,
      usage: usage.total,
      lookups: usage.lookups,
      readEveryPage: usage.readEveryPage,
      millis: Math.round(performance.now() - startedAt),
      model: usage.model ?? verdictModel,
      fallback: usage.fallback,
      ...deployment(),
    }
  })

  return job
}
