/**
 * The models the advisor's evals can ask, picked with --model=<name>, and what
 * each costs, so a run says what an answer came to rather than leaving it to
 * list prices: the tokenizers read the same Icelandic prompt in very different
 * numbers of tokens.
 */
import { google } from '@ai-sdk/google'
import { openai } from '@ai-sdk/openai'
import type { generateText, LanguageModelUsage } from 'ai'

import { advisorEffort, advisorModel } from '@/modules/chat/model'

type Call = Pick<
  Parameters<typeof generateText>[0],
  'model' | 'providerOptions'
>

interface Candidate {
  name: string
  call: () => Call
  /** Dollars a million tokens, Dec 2026 list prices */
  price: {
    input: number
    cachedInput: number
    /** What the input the cache keeps costs where writing it is billed */
    cacheWrite: number
    output: number
  }
}

const candidates: Record<string, Candidate> = {
  sol: {
    name: `${advisorModel} (${advisorEffort})`,
    call: () => ({
      model: openai(advisorModel),
      providerOptions: { openai: { reasoningEffort: advisorEffort } },
    }),
    // OpenAI bills the prefix it writes to its 30-minute cache at 1.25 times
    // the input price, and reads it on Sol at 0.05 times
    price: { input: 2, cachedInput: 0.1, cacheWrite: 2.5, output: 10 },
  },
  terra: {
    name: 'gpt-6.1-terra (none)',
    call: () => ({
      model: openai('gpt-6.1-terra'),
      providerOptions: { openai: { reasoningEffort: 'none' } },
    }),
    // A guess, not checked against OpenAI's price list
    price: {
      input: 0.75,
      cachedInput: 0.0375,
      cacheWrite: 0.9375,
      output: 4.5,
    },
  },
  // Doubles to $1.50/$0.15/$7.50 on 1 January 2027
  gemini: {
    name: 'gemini-3.8-flash (low)',
    call: () => ({
      model: google('gemini-3.8-flash'),
      providerOptions: {
        google: { thinkingConfig: { thinkingLevel: 'low' } },
      },
    }),
    // Its implicit cache bills no write
    price: { input: 0.75, cachedInput: 0.075, cacheWrite: 0.75, output: 3.75 },
  },
}

/** The model --model= names, the advisor's without one */
export const chosenModel = (): Candidate => {
  const name =
    process.argv.find((arg) => arg.startsWith('--model='))?.slice(8) ?? 'sol'
  const candidate = candidates[name]
  if (!candidate) {
    throw new Error(
      `No model ${name}, only ${Object.keys(candidates).join(', ')}`,
    )
  }
  return candidate
}

export const costOf = (
  { price }: Candidate,
  usage: LanguageModelUsage,
): number => {
  const cached = usage.inputTokenDetails?.cacheReadTokens ?? 0
  const written = usage.inputTokenDetails?.cacheWriteTokens ?? 0
  const input = (usage.inputTokens ?? 0) - cached - written
  return (
    (input * price.input +
      cached * price.cachedInput +
      written * price.cacheWrite +
      (usage.outputTokens ?? 0) * price.output) /
    1_000_000
  )
}
