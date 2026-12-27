/**
 * Scores how the advisor offers the list: asked for a group of cars, it should
 * write a [list:…] marker that reads as the filters asked for and name only a
 * few of the cars; asked about one car or something general, it should write
 * none. Every answer is also checked for marker text left in what is shown.
 *
 *   node --env-file=.env.local --import ./scripts/resolve.ts scripts/eval-advisor-list.ts [--model=sol|terra|gemini] [--runs=2] [--verbose] [--dry]
 *
 * Every case is a real, billed request carrying the whole prompt, about
 * 35 thousand input tokens, without tools: a run of all of them is some tens
 * of cents.
 */
import { generateText } from 'ai'
import { isDeepStrictEqual } from 'node:util'

import systemPrompt from '@/app/api/chat/prompt'
import { readListMarker, readStoredList } from '@/modules/chat/answerList'
import { splitMarkers } from '@/modules/chat/answerMarkers'
import { chosenModel, costOf } from './advisorModels'
import type { Filters } from '@/modules/list/filters'

const model = chosenModel()
const verbose = process.argv.includes('--verbose')
const dry = process.argv.includes('--dry')
const runs = Number(
  process.argv.find((arg) => arg.startsWith('--runs='))?.slice(7) ?? 1,
)

// The most cars an answer that offers the list should name: the prompt asks
// for three or so
const MOST_NAMED = 4

interface Case {
  question: string
  /** The filters the list should be offered with; none for a question the
   * list does not answer, and `undefined` where either is fair */
  list: Filters | null | undefined
}

const group = (question: string, list: Filters): Case => ({ question, list })
const single = (question: string): Case => ({ question, list: null })
const either = (question: string): Case => ({ question, list: undefined })

const cases: Case[] = [
  group('Hvaða rafbílar fara meira en 600 km á hleðslunni?', { range: 600 }),
  group('Hvaða sjö sæta rafbílar eru í boði?', { seats: 7 }),
  group('Hvaða fjórhjóladrifnu rafbílar kosta undir 8 milljónum?', {
    drive: ['AWD'],
    price: 8_000_000,
  }),
  group('Hvaða rafbílar geta dregið 1500 kg eða meira?', { towing: 1500 }),
  group('Hvaða rafbílar eru undir 5 milljónum?', { price: 5_000_000 }),
  group('Hvaða rafbílar fara í hundrað á undir 4 sekúndum?', {
    acceleration: 4,
  }),
  group('Hvaða rafbílar eru með yfir 200 mm veghæð?', {
    groundClearance: 200,
  }),
  group('Hvaða sjö sæta rafbílar fara yfir 500 km?', {
    seats: 7,
    range: 500,
  }),
  group('Hvaða afturhjóladrifnu rafbílar eru í boði?', { drive: ['RWD'] }),
  group(
    'Mig vantar rafbíl undir 6 milljónum sem dregur að minnsta kosti 1000 kg',
    {
      price: 6_000_000,
      towing: 1000,
    },
  ),
  group('Hvaða rafbíla er hægt að fá frá Kia og Hyundai?', {
    make: ['Kia', 'Hyundai'],
  }),
  single('Hvað fer Kia EV3 Long Range langt á hleðslunni?'),
  single('Hvort er betra, Tesla Model Y eða Skoda Enyaq?'),
  single('Hvað kostar að hlaða rafbíl heima?'),
  single('Er rafbíll góður kostur á Íslandi að vetri til?'),
  either('Hvaða rafbíl mælir þú með fyrir fjölskyldu með tvö börn?'),
  either('Hver er ódýrasti rafbíllinn?'),
]

interface Result {
  case: Case
  /** The marker's query as written, or none */
  marker: string | undefined
  /** As the route stores it, or none if it does not read */
  read: Filters | undefined
  named: number
  leaked: boolean
  cost: number
  text: string
}

// The cars it names in so many words: its [car:…] tags, or its bullets where
// it tagged fewer
const namedIn = (text: string, tagged: number) =>
  Math.max(
    tagged,
    text.split('\n').filter((line) => /^\s*[-*•]\s/.test(line)).length,
  )

const ask = async (testCase: Case): Promise<Result> => {
  const { text, usage } = await generateText({
    ...model.call(),
    instructions: systemPrompt,
    prompt: testCase.question,
  })
  const split = splitMarkers(text)
  const marker = split.lists[0]
  const stored = marker ? readListMarker(marker) : undefined
  return {
    case: testCase,
    marker,
    read: stored ? readStoredList(stored) : undefined,
    named: namedIn(split.text, split.cars.length),
    leaked: /\[(list|listi|car|q):/.test(split.text),
    cost: costOf(model, usage),
    text: split.text.trim(),
  }
}

const inParallel = async <T, R>(
  items: T[],
  limit: number,
  work: (item: T) => Promise<R>,
): Promise<R[]> => {
  const results: R[] = []
  let next = 0
  const worker = async () => {
    while (next < items.length) {
      const index = next++
      results[index] = await work(items[index]!)
    }
  }
  await Promise.all(Array.from({ length: limit }, worker))
  return results
}

const percent = (count: number, of: number) =>
  `${count}/${of} (${Math.round((count / of) * 100)}%)`

const main = async () => {
  console.log(`${model.name}, ${cases.length} cases × ${runs}`)

  if (dry) {
    for (const { question, list } of cases) {
      console.log(
        `${question} → ${list === null ? 'no list' : list === undefined ? 'either' : JSON.stringify(list)}`,
      )
    }
    return
  }

  const all = Array.from({ length: runs }, () => cases).flat()
  const results = await inParallel(all, 4, async (testCase) => {
    try {
      return await ask(testCase)
    } catch (error) {
      console.error(`Failed: ${testCase.question}`, error)
      return undefined
    }
  })
  const done = results.filter((result) => result !== undefined)

  const groups = done.filter(({ case: { list } }) => list)
  const singles = done.filter(({ case: { list } }) => list === null)
  // In any order, as a list of makes opens the same cars however it is written
  const sorted = (filters: Filters | null | undefined) =>
    filters &&
    Object.fromEntries(
      Object.entries(filters).map(([key, value]) => [
        key,
        Array.isArray(value) ? value.map(String).toSorted() : value,
      ]),
    )
  const right = (result: Result) =>
    isDeepStrictEqual(sorted(result.read), sorted(result.case.list))

  console.log('\nasked for a group')
  console.log(
    `  offers the list    ${percent(groups.filter((r) => r.marker).length, groups.length)}`,
  )
  console.log(
    `  marker reads       ${percent(groups.filter((r) => r.read).length, groups.length)}`,
  )
  console.log(
    `  filters as asked   ${percent(groups.filter(right).length, groups.length)}`,
  )
  console.log(
    `  names ≤${MOST_NAMED} cars      ${percent(groups.filter((r) => r.marker && r.named <= MOST_NAMED).length, groups.filter((r) => r.marker).length)}`,
  )
  console.log('\nasked about one car or nothing in particular')
  console.log(
    `  offers no list     ${percent(singles.filter((r) => !r.marker).length, singles.length)}`,
  )
  console.log(
    `\nmarker text shown    ${done.filter((r) => r.leaked).length} of ${done.length}`,
  )
  const cost = done.reduce((sum, result) => sum + result.cost, 0)
  console.log(
    `cost                 $${(cost / done.length).toFixed(4)} per answer, $${cost.toFixed(2)} in all`,
  )
  if (done.length < all.length) {
    console.log(`failed requests      ${all.length - done.length}`)
  }

  for (const result of done) {
    const wrong =
      result.leaked ||
      (result.case.list === null && result.marker) ||
      (result.case.list && (!right(result) || result.named > MOST_NAMED))
    if (!wrong && !verbose) continue
    console.log(`\n${wrong ? '✗' : '✓'} ${result.case.question}`)
    console.log(
      `  expected ${result.case.list === null ? 'no list' : JSON.stringify(result.case.list ?? 'either')}`,
    )
    console.log(
      `  marker ${result.marker ?? '(none)'} → ${JSON.stringify(result.read ?? null)}, ${result.named} cars named`,
    )
    if (verbose || result.leaked) {
      console.log(`  ${result.text.replaceAll('\n', '\n  ')}`)
    }
  }
}

await main()
