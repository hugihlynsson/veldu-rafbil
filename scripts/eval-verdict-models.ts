/**
 * Writes the comparison verdict for sets people opened with the models below,
 * from the route's own prompt and pages, beside the verdict production keeps
 * for each set, and reports each model's time to first text, total time,
 * tokens and cost. Read the verdicts, not just the table: what decides it is
 * the Icelandic and whether the figures hold.
 *
 *   node --env-file=.env.local --import ./scripts/resolve.ts scripts/eval-verdict-models.ts [--models=a,b] [--sets=file.json] [--system-extra=file.txt] [--out=file.md] [--details-file] [--dry]
 *
 * Every call is billed: twenty sets cost about 9 cents on Sol, 40 on Opus 5.6
 * and a dollar on Fable, so ask before running any. --dry reads
 * the pages and the kept verdicts and calls no model. --system-extra adds
 * rules to try after the route's system prompt. The kept verdicts are read
 * as a crawler, which the route answers only from its cache, so reading them
 * writes none.
 */
import {
  anthropic,
  type AnthropicLanguageModelOptions,
} from '@ai-sdk/anthropic'
import { openai, type OpenAIResponsesProviderOptions } from '@ai-sdk/openai'
import { streamText, type LanguageModel, type LanguageModelUsage } from 'ai'
import { readFileSync, writeFileSync } from 'node:fs'

import type { Car } from '@/modules/data/cars'
import { carSlug } from '@/modules/data/getCarId'
import { resolveSlugs } from '@/modules/detail/slugs'
import { readVerdict } from '@/modules/detail/readVerdict'
import { SITE_URL } from '@/modules/siteUrl'
import { readCarPage } from '@/app/api/chat/tools/fetchCarDetails'
import {
  fableVerdictPrompt,
  solVerdictPrompt,
  verdictDetails,
  verdictPrompt,
} from '@/app/api/verdict/[...slugs]/prompt'

// Twenty of the sets shown most in production, 2026-11-16 to 2026-12-16
const shownMost = [
  ['xpeng-g9l-rwd-long-range', 'xpeng-x9-awd-performance'],
  ['leapmotor-b03x-design', 'mg-mg4-urban-long-range'],
  ['subaru-e-outback-base', 'toyota-bz4x-touring-base'],
  ['bmw-ix3-50-xdrive', 'hongqi-ehs7-premium', 'volvo-ex60-p12'],
  ['hongqi-ehs5-base', 'leapmotor-c10-design-awd'],
  ['xpeng-g6-rwd-standard-range', 'xpeng-l03-awd-performance'],
  ['subaru-solterra-base', 'toyota-bz4x-awd'],
  ['leapmotor-b03x-life', 'leapmotor-t03-base'],
  [
    'jac-e30x-base',
    'leapmotor-b03x-design',
    'leapmotor-b05-design',
    'mg-mg4-urban-long-range',
  ],
  [
    'hyundai-inster-base',
    'leapmotor-b03x-life',
    'leapmotor-t03-base',
    'mg-mg4-urban-standard-range',
  ],
  ['skoda-enyaq-85x', 'smart-5-pulse'],
  [
    'kia-ev3-long-range-awd',
    'skoda-elroq-85x',
    'volkswagen-id-4-pro-4motion',
    'xpeng-g6-awd-performance',
  ],
  ['byd-tang-flagship', 'skoda-peaq-90x', 'xpeng-x9-awd-performance'],
  ['byd-tang-flagship', 'xpeng-x9-awd-performance'],
  ['hyundai-inster-base', 'leapmotor-b03x-design'],
  [
    'bmw-ix3-50-xdrive',
    'hongqi-ehs7-premium',
    'mercedes-benz-glc-400-4matic',
    'volvo-ex60-p12',
  ],
  ['audi-a6-e-tron-sportback-quattro', 'mercedes-benz-c-400-4matic'],
  ['bmw-ix3-50-xdrive', 'toyota-bz4x-touring-awd', 'volvo-ex60-p10'],
  ['toyota-proace-city-verso-base', 'toyota-proace-verso-base'],
  ['bmw-i7-60-xdrive', 'mercedes-benz-eqs-580-4matic'],
]

interface Candidate {
  name: string
  model: () => LanguageModel
  providerOptions: Parameters<typeof streamText>[0]['providerOptions']
  /** USD per million tokens */
  price: { input: number; cachedInput: number; output: number }
  /** The rules it is given, the route's for the models it uses */
  prompt: typeof verdictPrompt
}

const claude = (
  id: string,
  price: Candidate['price'],
  prompt = verdictPrompt,
): Candidate => ({
  name: `${id}-low`,
  model: () => anthropic(id),
  providerOptions: {
    anthropic: {
      effort: 'low',
      fallbacks: 'default',
    } satisfies AnthropicLanguageModelOptions,
  },
  price,
  prompt,
})

const gpt = (id: string, price: Candidate['price']): Candidate => ({
  name: `${id}-low`,
  model: () => openai(id),
  providerOptions: {
    openai: { reasoningEffort: 'low' } satisfies OpenAIResponsesProviderOptions,
  },
  price,
  prompt: solVerdictPrompt,
})

const candidates: Candidate[] = [
  gpt('gpt-6.2-sol', { input: 2, cachedInput: 0.1, output: 10 }),
  gpt('gpt-6.2-astra', { input: 8, cachedInput: 0.4, output: 40 }),
  gpt('gpt-6.3-astra', { input: 8, cachedInput: 0.4, output: 40 }),
  claude(
    'claude-fable-5-2',
    { input: 8, cachedInput: 0.2, output: 40 },
    fableVerdictPrompt,
  ),
  claude('claude-opus-5-6', { input: 4, cachedInput: 0.2, output: 20 }),
  claude('claude-sonnet-5-6', { input: 2, cachedInput: 0.1, output: 10 }),
  claude('claude-opus-5-5', { input: 4, cachedInput: 0.2, output: 20 }),
  claude('claude-sonnet-5-5', { input: 2, cachedInput: 0.1, output: 10 }),
]

const arg = (name: string) =>
  process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3)
const dry = process.argv.includes('--dry')
const chosenNames = arg('models')?.split(',') ?? ['claude-opus-5-6-low']
const chosen = candidates.filter((c) => chosenNames.includes(c.name))
if (chosen.length !== chosenNames.length) {
  throw new Error(`Models are ${candidates.map((c) => c.name).join(', ')}`)
}
const out = arg('out') ?? 'verdict-models.md'
const setsFile = arg('sets')
const sets: string[][] = setsFile
  ? JSON.parse(readFileSync(setsFile, 'utf8'))
  : shownMost
// ev-database answers 429 to some machines for days at a time; this reads
// each car's committed details instead, which are thinner than its page
const fromDetails = process.argv.includes('--details-file')
const committedDetails: Record<string, Record<string, unknown>> = fromDetails
  ? JSON.parse(readFileSync('scripts/carDetails.json', 'utf8'))
  : {}
const detailLabels: Record<string, string> = {
  body: 'Body',
  segment: 'Segment',
  length: 'Length (mm)',
  cargo: 'Cargo volume (l)',
  cargoWithFrunk: 'Cargo volume incl. frunk (l)',
  cargoMax: 'Cargo volume, seats folded (l)',
  frunk: 'Frunk (l)',
  warrantyYears: 'Battery warranty (years)',
  warrantyKm: 'Battery warranty (km)',
}
const pageFromDetails = (car: Car) => {
  const entry = committedDetails[carSlug(car)]
  if (!entry) return { car }
  const specifications = Object.entries(detailLabels)
    .filter(([key]) => entry[key] !== undefined)
    .map(([key, label]) => `${label}: ${String(entry[key])}`)
    .join('\n')
  return { car, specifications, found: true as const }
}
const extraFile = arg('system-extra')
const systemExtra = extraFile
  ? `\n\n${readFileSync(extraFile, 'utf8').trim()}`
  : ''

const costOf = ({ price }: Candidate, usage: LanguageModelUsage) => {
  const cached = usage.inputTokenDetails?.cacheReadTokens ?? 0
  const input = (usage.inputTokens ?? 0) - cached
  return (
    (input * price.input +
      cached * price.cachedInput +
      (usage.outputTokens ?? 0) * price.output) /
    1e6
  )
}

// What production keeps for a set, or null where it has written none
const keptVerdict = async (
  cars: ReadonlyArray<Car>,
): Promise<string[] | null> => {
  const response = await fetch(
    `${SITE_URL}/api/verdict/${cars.map(carSlug).join('/')}`,
    { headers: { 'User-Agent': 'veldu-rafbil-eval-bot/1' } },
  )
  if (!response.ok) return null
  const [line = '{}'] = (await response.text()).split('\n')
  const event = JSON.parse(line)
  return event.type === 'verdict' ? event.verdict.paragraphs : null
}

interface Run {
  candidate: string
  set: string
  firstTextMs?: number
  totalMs: number
  inputTokens: number
  outputTokens: number
  reasoningTokens: number
  cost: number
  paragraphs: string[]
  error?: string
}

const prompts = (
  await Promise.all(
    sets.map(async (slugs) => {
      const { cars } = resolveSlugs(slugs)
      if (cars.length !== slugs.length || cars.some((car) => car.deprecated)) {
        console.warn(`Skipped ${slugs.join(', ')}: a car is gone or renamed`)
        return []
      }
      const compared = cars.toSorted((a, b) =>
        carSlug(a).localeCompare(carSlug(b)),
      )
      const readStarted = performance.now()
      const pages = await Promise.all(
        compared.map(async (car) =>
          fromDetails
            ? pageFromDetails(car)
            : car.evDatabaseUrl
              ? { car, ...(await readCarPage(car.evDatabaseUrl)) }
              : { car },
        ),
      )
      const readMs = Math.round(performance.now() - readStarted)
      return [
        {
          set: compared.map((car) => car.label).join(' · '),
          read: pages.filter((p) => 'found' in p && p.found).length,
          readMs,
          kept: await keptVerdict(compared),
          compared,
          details: verdictDetails(pages),
        },
      ]
    }),
  )
).flat()

for (const p of prompts) {
  console.log(
    `${p.set}: ${p.read} pages read in ${p.readMs} ms, ${p.kept ? 'a verdict kept' : 'none kept'}`,
  )
}
if (dry) process.exit(0)

const runs: Run[] = []
for (const p of prompts) {
  for (const candidate of chosen) {
    const { system, prompt } = candidate.prompt(p.compared)
    const started = performance.now()
    let firstTextMs: number | undefined
    let text = ''
    let error: string | undefined
    let usage: LanguageModelUsage | undefined
    try {
      const result = streamText({
        model: candidate.model(),
        instructions: system + systemExtra,
        prompt: `${prompt}\n\n${p.details}`,
        providerOptions: candidate.providerOptions,
        maxOutputTokens: 16_384,
        abortSignal: AbortSignal.timeout(100_000),
      })
      for await (const part of result.stream) {
        if (part.type === 'text-delta') {
          firstTextMs ??= Math.round(performance.now() - started)
          text += part.text
        } else if (
          part.type === 'custom' &&
          part.kind === 'anthropic.fallback'
        ) {
          text = ''
        } else if (part.type === 'error') {
          throw part.error
        }
      }
      usage = await result.usage
      const finish = await result.finishReason
      if (finish !== 'stop') error = `finished with ${finish}`
    } catch (caught) {
      error = String(caught)
    }
    const run: Run = {
      candidate: candidate.name,
      set: p.set,
      firstTextMs,
      totalMs: Math.round(performance.now() - started),
      inputTokens: usage?.inputTokens ?? 0,
      outputTokens: usage?.outputTokens ?? 0,
      reasoningTokens: usage?.outputTokenDetails?.reasoningTokens ?? 0,
      cost: usage ? costOf(candidate, usage) : 0,
      paragraphs: readVerdict(text)?.paragraphs ?? [],
      error,
    }
    runs.push(run)
    console.log(
      `${run.candidate.padEnd(22)} first ${String(run.firstTextMs ?? '-').padStart(6)} ms, done ${String(run.totalMs).padStart(6)} ms, ${run.inputTokens} in / ${run.outputTokens} out (${run.reasoningTokens} reasoning), $${run.cost.toFixed(4)}${run.error ? `, ${run.error}` : ''}`,
    )
  }
}

const median = (values: number[]): number => {
  const sorted = values.toSorted((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  if (sorted.length === 0) return Number.NaN
  return sorted.length % 2
    ? (sorted[mid] ?? Number.NaN)
    : ((sorted[mid - 1] ?? 0) + (sorted[mid] ?? 0)) / 2
}

const summary = chosen.map(({ name }) => {
  const mine = runs.filter((r) => r.candidate === name && !r.error)
  return {
    name,
    ok: `${mine.length}/${prompts.length}`,
    firstTextMs: median(mine.flatMap((r) => r.firstTextMs ?? [])),
    totalMs: median(mine.map((r) => r.totalMs)),
    outputTokens: median(mine.map((r) => r.outputTokens)),
    costPerVerdict: mine.reduce((sum, r) => sum + r.cost, 0) / mine.length,
  }
})
console.table(summary)
console.log(`Spent $${runs.reduce((sum, r) => sum + r.cost, 0).toFixed(3)}`)

const md = [
  '# Verdicts by model',
  '',
  '| Model | OK | First text (median) | Done (median) | Output tokens | $/verdict |',
  '| --- | --- | --- | --- | --- | --- |',
  ...summary.map(
    (s) =>
      `| ${s.name} | ${s.ok} | ${(s.firstTextMs / 1000).toFixed(1)} s | ${(s.totalMs / 1000).toFixed(1)} s | ${s.outputTokens} | $${s.costPerVerdict.toFixed(4)} |`,
  ),
  '',
  ...prompts.flatMap((p) => [
    `## ${p.set}`,
    '',
    ...(p.kept
      ? ['### Kept in production', '', ...p.kept.flatMap((line) => [line, ''])]
      : []),
    ...runs
      .filter((r) => r.set === p.set)
      .flatMap((r) => [
        `### ${r.candidate}`,
        '',
        `_first text ${r.firstTextMs ?? '-'} ms, done ${r.totalMs} ms, $${r.cost.toFixed(4)}${r.error ? `, ${r.error}` : ''}_`,
        '',
        ...r.paragraphs.flatMap((paragraph) => [paragraph, '']),
      ]),
  ]),
].join('\n')
writeFileSync(out, md)
console.log(`Wrote ${out}`)
