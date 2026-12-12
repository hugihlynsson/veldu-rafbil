/**
 * Prints what to write each car's review in modules/data/carReviews.ts from,
 * for whoever writes it, by hand or as a coding agent: the rules in
 * scripts/reviewPrompt.ts, the car's figures and where it stands, and the
 * facts key the entry carries.
 *
 *   node --import ./scripts/resolve.ts scripts/car-reviews.ts                    the missing and out-of-date ones, if only a few
 *   node --import ./scripts/resolve.ts scripts/car-reviews.ts --due              the missing and out-of-date ones, however many
 *   node --import ./scripts/resolve.ts scripts/car-reviews.ts <slug>…            these, afresh
 *   node --import ./scripts/resolve.ts scripts/car-reviews.ts --questions <slug>…
 *                                                                  only the questions, from the review as it is
 *   node --import ./scripts/resolve.ts scripts/car-reviews.ts --details          only the details of cars with none, or a changed link
 *   node --import ./scripts/resolve.ts scripts/car-reviews.ts --refresh-details  only the details, from ev-database, slowly
 *
 * A run that prints no brief puts carReviews.ts in the list's order and
 * formats it, so a bare run once the reviews are written both tidies the file
 * and says whether any is still due; one that still prints a brief exits 1,
 * as a run that leaves work undone always has. Every run stops at an entry
 * for a slug no car on the list has.
 *
 * A review is written from every car's details in scripts/carDetails.json,
 * whichever are written: where a car stands on boot space is among all of
 * them. Its towing is the list's own, in newCars.ts. A car with none there is
 * looked up first, on its ev-database page or else the site's front-page
 * list, and one found on neither stops the run until it is written in by
 * hand, as the write-car-reviews skill says.
 */
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'

import cars, { type Car } from '@/modules/data/cars'
import { carSlug } from '@/modules/data/getCarId'
import carReviews from '@/modules/data/carReviews'
import {
  MIN_QUESTIONS,
  questionsBrief,
  questionsRules,
  reviewBrief,
  reviewFactsKey,
  reviewRules,
  type DetailsOf,
} from './reviewPrompt'
import {
  allowedURLs,
  fetchOnSite,
  readCapped,
  readCarSpecs,
} from '@/modules/data/evDatabase'
import {
  lacking,
  listEntry,
  pageEntry,
  pruned,
  toRefresh,
  type DetailsFile,
} from './carDetails'
import { evDatabaseId, fetchList, LIST_URL } from './evDatabaseList'

const file = path.join(import.meta.dirname, '../modules/data/carReviews.ts')

// One page at a time, ten in 90 s: reading 200 at six at once got a block
// from ev-database that lasted weeks
const PAGE_INTERVAL_MS = 9_000
// A car added or repriced puts itself and a few neighbours out of date. A
// change to the grant puts nearly every one, and writing them all is a
// decision of its own, asked for with --due rather than walked into
const MAX_UNASKED = 8
// Below this share of cars with details, every standing on boot space would
// be among too few of them to mean much
const MIN_WITH_DETAILS = 0.9

const detailsFile = path.join(import.meta.dirname, 'carDetails.json')
const today = Temporal.Now.plainDateISO('Atlantic/Reykjavik').toString()

const readDetailsFile = (): DetailsFile =>
  JSON.parse(readFileSync(detailsFile, 'utf8')) as DetailsFile

const saveDetailsFile = (file: DetailsFile) =>
  writeFileSync(detailsFile, `${JSON.stringify(pruned(cars, file), null, 2)}\n`)

const args = process.argv.slice(2)
const allDue = args.includes('--due')
const onlyQuestions = args.includes('--questions')
const refreshDetails = args.includes('--refresh-details')
const onlyDetails = args.includes('--details')
const noReviews = refreshDetails || onlyDetails
const named = new Set(args.filter((arg) => !arg.startsWith('--')))

const flags = ['--due', '--questions', '--details', '--refresh-details']
const unknownFlags = args.filter(
  (arg) => arg.startsWith('--') && !flags.includes(arg),
)
if (unknownFlags.length > 0) {
  throw new Error(
    `Unknown ${unknownFlags.join(', ')}: it takes ${flags.join(', ')} and slugs`,
  )
}

const unknown = [...named].filter(
  (slug) => !cars.some((car) => carSlug(car) === slug),
)
if (unknown.length > 0) {
  throw new Error(`No car on the list has the slug ${unknown.join(', ')}`)
}
if (onlyQuestions && named.size === 0) {
  throw new Error('Name the cars whose questions to write')
}
const unreviewed = [...named].filter((slug) => !carReviews[slug])
if (onlyQuestions && unreviewed.length > 0) {
  throw new Error(
    `The questions are written from the review, and ${unreviewed.join(', ')} has none yet`,
  )
}
const staleNamed = cars.filter(
  (car) =>
    named.has(carSlug(car)) &&
    carReviews[carSlug(car)] &&
    carReviews[carSlug(car)]!.facts !== reviewFactsKey(car),
)
if (onlyQuestions && staleNamed.length > 0) {
  throw new Error(
    `The review of ${staleNamed.map(carSlug).join(', ')} is out of date: write it again first, and its questions with it`,
  )
}

const due =
  onlyQuestions || noReviews
    ? []
    : cars.filter((car) => {
        const slug = carSlug(car)
        if (named.size > 0) return named.has(slug)
        return (
          !carReviews[slug] || carReviews[slug].facts !== reviewFactsKey(car)
        )
      })

const questionsDue = onlyQuestions
  ? cars.filter((car) => named.has(carSlug(car)))
  : []

// Kept reviews with too few questions, which carReviews.test.ts fails on
const fewQuestions = cars.filter((car) => {
  const review = carReviews[carSlug(car)]
  return review && !due.includes(car) && review.questions.length < MIN_QUESTIONS
})

// Every car on the list, in its order
const save = () => {
  const entries = cars.flatMap((car) => {
    const review = carReviews[carSlug(car)]
    return review ? [`  '${carSlug(car)}': ${JSON.stringify(review)},`] : []
  })
  writeFileSync(
    file,
    `// The review on each car's page, by slug, written from what
// scripts/car-reviews.ts prints for it, as the write-car-reviews skill says.
// Read in the pull request like any other change to the data. A run writes
// it afresh from its entries, so a comment put in it is not kept.
// carReviews.test.ts fails while a car has none, or one out of date.

export interface CarReview {
  paragraphs: ReadonlyArray<string>
  /** Questions to start the page's chat on, written from the review */
  questions: ReadonlyArray<string>
  /** The figures it was written from, as reviewFactsKey hashes them */
  facts: string
}

const carReviews: Readonly<Record<string, CarReview>> = {
${entries.join('\n')}
}

export default carReviews
`,
  )
  execFileSync('npx', ['oxfmt', file], { stdio: 'ignore' })
}

// Each of the cars' pages, one at a time and stopping at the first 429:
// every page after it would be one too, and asking only keeps the block going
const readPages = async (
  wanted: ReadonlyArray<Car>,
  file: DetailsFile,
): Promise<{ read: number; limited: boolean; gone: Set<string> }> => {
  const urls = [
    ...new Set(wanted.flatMap((car) => car.evDatabaseUrl ?? [])),
  ].filter((url) => allowedURLs.has(url))
  let read = 0
  // A wrong slug is a 404 even for a car the site has
  const gone = new Set<string>()
  for (const [index, url] of urls.entries()) {
    if (index > 0) await sleep(PAGE_INTERVAL_MS)
    const response = await fetchOnSite(url).catch(() => null)
    if (response?.status === 429) {
      await response.body?.cancel()
      return { read, limited: true, gone }
    }
    if (!response?.ok) {
      await response?.body?.cancel()
      if (response?.status === 404 || response?.status === 410) gone.add(url)
      console.error(
        `Could not read ${url} (${response?.status ?? 'no answer'})`,
      )
      continue
    }
    const specs = readCarSpecs(url, await readCapped(response))
    for (const car of wanted) {
      if (car.evDatabaseUrl === url) {
        file[carSlug(car)] = pageEntry(specs, url, today)
      }
    }
    saveDetailsFile(file)
    read++
  }
  return { read, limited: false, gone }
}

// Some 9 MB in one request, rather than a page for each car
const readFromList = async (wanted: ReadonlyArray<Car>, file: DetailsFile) => {
  const read = await fetchList()
  if ('error' in read) {
    console.error(`Could not read ${LIST_URL}: ${read.error}`)
    return
  }
  for (const car of wanted) {
    const url = car.evDatabaseUrl
    const row = url && read.list.get(evDatabaseId(url) ?? '')
    if (row) file[carSlug(car)] = listEntry(row.specs, url, today)
  }
  saveDetailsFile(file)
}

// Given rather than left to the writer to look up, so a car's boot is never
// left unsaid where it stands out. Kept in the repo rather than read each run, so a run reads only the cars added since,
// and a block on ev-database holds up nothing but a new car's review
const loadDetails = async (): Promise<DetailsOf> => {
  const file = readDetailsFile()
  const { limited, gone } = await readPages(lacking(cars, file), file)
  if (limited) console.log('ev-database answered 429; trying its front page')
  // The list has a car by its id alone, and would hide a broken link
  const listed = lacking(cars, file).filter(
    (car) => car.evDatabaseUrl && !gone.has(car.evDatabaseUrl),
  )
  if (listed.length > 0) await readFromList(listed, file)

  const missing = lacking(cars, file)
  const broken = missing.filter(
    (car) => car.evDatabaseUrl && gone.has(car.evDatabaseUrl),
  )
  if (broken.length > 0) {
    throw new Error(
      `The ev-database page of ${broken.map(carSlug).join(', ')} is not there. Fix its evDatabaseUrl in newCars.ts, finding the page with scripts/ev-database-list.ts`,
    )
  }
  const missingDue = missing.filter((car) => due.includes(car))
  const hint = `Write theirs into ${path.relative(process.cwd(), detailsFile)} by hand, from the maker's specifications, as the write-car-reviews skill says`
  if (missingDue.length > 0) {
    throw new Error(
      `No details for ${missingDue.map(carSlug).join(', ')}, whose reviews would guess the body and boot without them. ${hint}`,
    )
  }
  if (missing.length > cars.length * (1 - MIN_WITH_DETAILS)) {
    throw new Error(
      `No details for ${missing.length} cars: ${missing.map(carSlug).join(', ')}. ${hint}`,
    )
  }
  return (car) => file[carSlug(car)]
}

// Brings the details read off the list, or long ago, up to their pages. A
// run of its own, as at ten pages in 90 s it can take half an hour, and safe
// to cut short or start again: each page is saved as it is read
const refresh = async () => {
  const file = readDetailsFile()
  const wanted = toRefresh(cars, file, today)
  const pages = new Set(wanted.map((car) => car.evDatabaseUrl)).size
  console.log(
    `Reading ${pages} ev-database pages, one every ${PAGE_INTERVAL_MS / 1000} s`,
  )
  const { read, limited } = await readPages(wanted, file)
  console.log(
    `Read ${read} of ${pages}${limited ? '; it answered 429, so the rest wait for a later run' : ''}`,
  )
}

const main = async () => {
  const orphans = Object.keys(carReviews).filter(
    (slug) => !cars.some((car) => carSlug(car) === slug),
  )
  // Each is someone's writing, maybe not yet committed: left for them to fix
  // or delete rather than dropped, as a mistyped slug is the usual cause.
  // Before the details are pruned, so a renamed car's are still there to move
  if (orphans.length > 0) {
    throw new Error(
      `No car on the list has the slug ${orphans.join(', ')}. Fix the entry's slug in ${path.relative(process.cwd(), file)}, or delete it if the car has left the list or been renamed, moving its entry in ${path.relative(process.cwd(), detailsFile)} to the new slug`,
    )
  }
  // A car no longer on the list drops out
  saveDetailsFile(readDetailsFile())
  if (refreshDetails) return refresh()
  if (onlyDetails) {
    await loadDetails()
    const missing = lacking(cars, readDetailsFile()).map(carSlug)
    console.log(
      missing.length > 0
        ? `No details yet for ${missing.join(', ')}`
        : 'Every car has its details',
    )
    return
  }
  if (questionsDue.length > 0) {
    // Only those already read: questions need no lookup a review did not
    const known = readDetailsFile()
    const details: DetailsOf = (car) => known[carSlug(car)]
    console.log(
      [
        `Write the questions to start on for each car below, replacing \`questions\` in its entry in ${path.relative(process.cwd(), file)}.`,
        `## The rules\n\n${questionsRules}`,
        ...questionsDue.map((car) =>
          questionsBrief(car, carReviews[carSlug(car)]!, details),
        ),
      ].join('\n\n'),
    )
    return
  }
  // Only a run that prints no brief rewrites the file, so the writer's copy
  // stays the one they last read while they write from one
  if (due.length === 0) {
    save()
    console.log(
      fewQuestions.length > 0
        ? `No review is due, but these have too few questions: ${fewQuestions.map(carSlug).join(' ')}. Print their brief with --questions`
        : 'No review is due',
    )
    if (fewQuestions.length > 0) process.exitCode = 1
    return
  }
  if (named.size === 0 && !allDue && due.length > MAX_UNASKED) {
    save()
    console.log(
      `${due.length} reviews are due, more than a car or two changing explains. Name the ones to write, or pass --due for the brief of them all:\n${due.map(carSlug).join(' ')}`,
    )
    process.exitCode = 1
    return
  }
  const details = await loadDetails()
  console.log(
    [
      `Write the review of each car below into ${path.relative(process.cwd(), file)}, in place of its entry or as a new one, then the questions to start on with each, written from its review. Then run this again with no arguments, which puts the file in order and says whether any is still due.`,
      `## The rules for a review\n\n${reviewRules}`,
      `## The rules for its questions\n\n${questionsRules}`,
      ...due.map((car) => reviewBrief(car, carReviews[carSlug(car)], details)),
    ].join('\n\n'),
  )
  // So a caller that checks, a person or the update-new-cars skill, sees the
  // reviews are not yet written
  if (named.size === 0 && !allDue) process.exitCode = 1
}

main().catch((error: unknown) => {
  console.error(error)
  process.exitCode = 1
})
