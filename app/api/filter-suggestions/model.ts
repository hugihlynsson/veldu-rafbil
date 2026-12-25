import type { FilterKey } from '@/modules/list/filters'
import {
  needsModel,
  parseFilterIntent,
  readsAsQuestion,
  within,
} from '@/modules/list/filterIntent'
import {
  suggestionsFromFilters,
  type FilterSuggestion,
} from '@/modules/list/filterSuggestions'
import {
  ADVISOR_KEY,
  intentQuestions,
  intentRequest,
  withNumbers,
  type IntentQuestion,
  type IntentRequest,
  type Option,
} from './questions'

// The share of the probability that has to be off "none" for a filter to be
// suggested at all, and for an unordered one, on the option itself
export const APPLY_THRESHOLD = 0.6

// The most chance we take of picking a bracket tighter than the person meant.
// Too loose shows a few cars too many; too tight hides the ones they wanted.
const TOO_TIGHT_RISK = 0.2

/**
 * Of brackets ordered loosest first, the tightest that is too tight with a
 * probability of at most `risk`: a quantile from the loose end rather than the
 * likeliest bracket, since a filter that is too tight fails quietly.
 */
export const conservativeIndex = (
  distribution: ReadonlyArray<number>,
  risk = TOO_TIGHT_RISK,
): number => {
  let looser = 0
  let index = 0
  while (index < distribution.length - 1) {
    looser += distribution[index] ?? 0
    if (looser > risk) break
    index += 1
  }
  return index
}

// Measured on the 192 Icelandic requests in cases.ts (December 2026; its
// answers came out the same on every run): with the parser it gets 186 exactly
// right to the parser's 98, at 98% precision and 97% recall, p95 ~170–340 ms,
// ~1,950 input tokens a request; 26 of the 28 that give a bare number for it
// to place, and all 30 questions to the advisor. Of the 8 held-out
// typed-number cases, written before TYPED_SHARE was set, 7. Jev (TypeSafe),
// the model before it, got 168–177 on the same cases: it read filters into
// vague wishes that never asked for them, where this one leans on a bracket
// beside a number the person typed, which TYPED_SHARE allows for. Ahead of it
// on the Artificial Analysis Decision Index too, 79 to 66, but chosen on these
// cases. Asked in Icelandic, Jev scored the same within run-to-run noise on
// ~28% more tokens, so the questions are English, with the Icelandic words for
// each filter glossed in them (the Icelandic set is in 48af344); not yet
// re-measured on this model. Jev 1.16 (jev-1.16.0, December 2026) is closer,
// 180–182 over three runs to 187 beside it, but reads four-wheel drive into
// wishes like "snöggur og ódýr" and misses seven seats in "stór
// fjölskyldubíll". No faster, no other cutoffs closed the gap, and at half the
// cost a request it saves about $0.0001. Worth another look if the drive and
// seats questions are reworded, as they were last tuned on this model. Re-run
// scripts/eval-filter-intent.ts before changing it. Dec 2026 list price: $0.10
// a million input tokens, output free — about $0.0002 a request, and about 3
// cents for an eval run.
export const suggestionsModel = 'gemini-decision-2'

// Someone who has typed on has no use for the answer, so it is not waited for
// long, and not asked twice
export const MODEL_TIMEOUT = 1_000

// The share of what applies that a number the person typed needs to win over
// the brackets. Beside a word like "langdrægur", Gemini Decision 2 splits a
// number that is meant for the filter with the bracket the word names: on
// cases.ts it gave those 0.12–0.99, and a number about something else 0.00.
const TYPED_SHARE = 0.1

// Above this, the request is a question for the advisor rather than a wish.
// On cases.ts every question scored 0.93 or more and every wish 0.34 or less.
const ADVISOR_THRESHOLD = 0.8

// The response is whatever came back over the wire, so it is read defensively
const readProbabilities = (
  answer: unknown,
  labels: string[],
): number[] | null => {
  if (!answer || typeof answer !== 'object') return null
  const probabilities = (answer as { probabilities?: unknown }).probabilities
  if (!probabilities || typeof probabilities !== 'object') return null
  const values = labels.map((label) => {
    const value = (probabilities as Record<string, unknown>)[label]
    return typeof value === 'number' && Number.isFinite(value) && value >= 0
      ? value
      : 0
  })
  const total = values.reduce((sum, value) => sum + value, 0)
  return total > 0 ? values.map((value) => value / total) : null
}

const readYes = (answer: unknown): number | null => {
  if (!answer || typeof answer !== 'object') return null
  const yes = (answer as { probability?: unknown }).probability
  return typeof yes === 'number' && within(yes, 0, 1) ? yes : null
}

const readsAsAdvisor = (answers: Record<string, unknown>) =>
  (readYes(answers[ADVISOR_KEY]) ?? 0) >= ADVISOR_THRESHOLD

interface Pick {
  suggestion: FilterSuggestion
  /** The number in the request it was made from */
  number?: string
  share: number
  /** The bracket to fall back on, should another filter take the number */
  fallback?: Pick
}

/**
 * The model's answers as suggestions. It can only ever pick one of the
 * options it was given, so the worst it can do is a wrong filter from our own
 * list or from the request's own numbers, never a value of its own.
 */
export const suggestionsFromAnswers = (
  answers: Record<string, unknown>,
  questions = intentQuestions,
): FilterSuggestion[] => {
  const picks = Object.values(questions).flatMap((question): Pick[] => {
    const {
      key,
      options,
      ordered,
      stated = [],
      threshold = APPLY_THRESHOLD,
    } = question as IntentQuestion<FilterKey>
    if (!Object.hasOwn(answers, key)) return []
    const all = [...options, ...stated]
    const probabilities = readProbabilities(answers[key], [
      'none',
      ...all.map((option) => option.label),
    ])
    if (!probabilities) return []

    const [none = 0, ...rest] = probabilities
    const pick = (
      option: Option<FilterKey>,
      probability: number,
      share = probability,
    ): Pick => ({
      suggestion: {
        key,
        value: option.value,
        source: 'model',
        probability,
      } as FilterSuggestion,
      number: option.number,
      share,
    })

    if (ordered) {
      const applies = 1 - none
      if (applies < threshold) return []
      const brackets = rest.slice(0, options.length)
      const numbers = rest.slice(options.length)
      const onBrackets = brackets.reduce((sum, share) => sum + share, 0)
      // What the person typed is taken as it stands, rather than leaned loose
      // like a bracket: there is no reading of it to be too tight about
      const likeliest = numbers.indexOf(Math.max(...numbers))
      const typed = stated[likeliest]
      const typedShare = numbers[likeliest]
      const bracket =
        options[conservativeIndex(brackets.map((share) => share / onBrackets))]
      if (
        typed &&
        typedShare !== undefined &&
        typedShare >= TYPED_SHARE * applies
      ) {
        // Only where the words ask for the filter without the number
        const fallback =
          bracket && onBrackets >= threshold
            ? pick(bracket, onBrackets)
            : undefined
        return [{ ...pick(typed, applies, typedShare), fallback }]
      }
      return bracket ? [pick(bracket, applies)] : []
    }

    // "seven" and the 7 in the request are one answer, and count as one
    const byValue = all.map((option) =>
      all.reduce(
        (sum, other, index) =>
          other.value === option.value ? sum + (rest[index] ?? 0) : sum,
        0,
      ),
    )
    const best = byValue.indexOf(Math.max(...byValue))
    const likeliest = all[best]
    const share = byValue[best]
    if (!likeliest || share === undefined || share < threshold) return []
    const option =
      stated.find(({ value }) => value === likeliest.value) ?? likeliest
    return [pick(option, share)]
  })

  // A question states no wish, so what the model reads into one is no filter;
  // a number the person typed in it still is
  const asksAdvisor = readsAsAdvisor(answers)

  // A number says one thing, so it goes to the filter surest it is about it
  const keeps = ({ number, share }: Pick) =>
    (number !== undefined || !asksAdvisor) &&
    (number === undefined ||
      !picks.some((other) => other.number === number && other.share > share))

  // A filter that loses its number to another still has the bracket its words
  // asked for
  return picks.flatMap(({ fallback, ...typed }) => {
    if (keeps(typed)) return [typed.suggestion]
    return fallback && keeps(fallback) ? [fallback.suggestion] : []
  })
}

export type ModelStatus = 'answered' | 'not-needed' | 'unavailable' | 'failed'

export type AskModel = (
  request: IntentRequest,
) => PromiseLike<{ answers: Record<string, unknown> }>

export interface SuggestionResult {
  suggestions: FilterSuggestion[]
  model: ModelStatus
  /**
   * The request reads as a question for the advisor, by the model when it
   * answered or by the text either way, so the bar's send goes to the chat
   * rather than to the list
   */
  asksAdvisor: boolean
}

/**
 * What the text says, and when words are left that the parser could not read,
 * what a model makes of them, for the filters the text did not set. Without a
 * model, or when it fails, the text alone still answers.
 */
export const suggestFilters = async (
  text: string,
  ask: AskModel | undefined,
): Promise<SuggestionResult> => {
  const parsed = parseFilterIntent(text)
  const fromText = suggestionsFromFilters(parsed.filters, 'text')
  const question = readsAsQuestion(text)
  const fromTextAlone = (model: ModelStatus): SuggestionResult => ({
    suggestions: fromText,
    model,
    asksAdvisor: question,
  })
  if (!needsModel(parsed)) return fromTextAlone('not-needed')

  const questions = withNumbers(parsed.numbers)
  const request = intentRequest(
    text,
    Object.keys(parsed.filters) as FilterKey[],
    questions,
  )
  if (Object.keys(request.questions).length === 0)
    return fromTextAlone('not-needed')
  if (!ask) return fromTextAlone('unavailable')

  try {
    const { answers } = await ask(request)
    const asked = Object.fromEntries(
      Object.keys(request.questions).map((key) => [key, answers[key]]),
    )
    return {
      suggestions: [...fromText, ...suggestionsFromAnswers(asked, questions)],
      model: 'answered',
      asksAdvisor: question || readsAsAdvisor(asked),
    }
  } catch {
    return fromTextAlone('failed')
  }
}
