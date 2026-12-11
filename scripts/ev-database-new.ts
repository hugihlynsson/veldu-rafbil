/**
 * What ev-database has added since the last run, and which cars on sale here
 * link a page it has since marked discontinued, from one read of its front
 * page. The update-new-cars skill says what to do with each.
 *
 *   node --import ./scripts/resolve.ts scripts/ev-database-new.ts            since the cursor in sources.md
 *   node --import ./scripts/resolve.ts scripts/ev-database-new.ts 3838       since that id
 */
import { readFileSync } from 'node:fs'
import path from 'node:path'

import cars, { allCars } from '@/modules/data/cars'
import { fetchList, pricesOf, type ListRow } from './evDatabaseList'
import {
  cursorLine,
  isWhole,
  newSince,
  readCursor,
  staleLinks,
  standingOf,
  type Cursor,
} from './evDatabaseNew'

const sourcesFile = path.join(
  import.meta.dirname,
  '../.claude/skills/update-new-cars/sources.md',
)

const since = (): Cursor => {
  const given = process.argv[2]
  if (given !== undefined) {
    // NaN or 0 would list nothing or the whole site, and say nothing of it
    if (!/^[1-9]\d*$/.test(given)) {
      throw new Error(`Name the id to start after, as 3912, not "${given}"`)
    }
    return { id: Number(given), unseen: [] }
  }
  const cursor = readCursor(readFileSync(sourcesFile, 'utf8'))
  if (cursor === undefined) {
    throw new Error(
      `No "Checked up to id <n>" in ${path.relative(process.cwd(), sourcesFile)}; name an id to start after`,
    )
  }
  return cursor
}

const describe = (row: ListRow): string => {
  const prices = pricesOf(row).join(' · ')
  return `${row.id}  ${row.name}  ${row.url}\n    ${row.availability ?? 'no availability given'}${prices ? `  ${prices}` : ''}`
}

const main = async () => {
  const after = since()
  const read = await fetchList()
  if ('error' in read) throw new Error(`Could not read the list: ${read.error}`)
  if (!isWhole(read.list, cars)) {
    throw new Error(
      `The front page held ${read.list.size} cars and fewer than half the pages the list links: not the list, or its markup changed`,
    )
  }

  const added = newSince(read.list, after)
  console.log(
    `\n${added.length} added since id ${after.id}${after.unseen.length > 0 ? ' or listed under it since' : ''}\n`,
  )
  for (const row of added) {
    const standing = standingOf(row, allCars)
    const note =
      standing.kind === 'linked' || standing.kind === 'same model'
        ? `${standing.kind}: ${standing.cars
            .map(
              (car) =>
                `${car.label}${car.deprecated ? ' (no longer sold)' : ''} → ${car.evDatabaseUrl ?? 'no link'}`,
            )
            .join('; ')}`
        : standing.kind
    console.log(`${describe(row)}\n    ${note}\n`)
  }
  const newest = Math.max(after.id, ...added.map((row) => Number(row.id)))
  const today = Temporal.Now.plainDateISO('Atlantic/Reykjavik').toString()
  console.log(
    `The cursor for sources.md, once every car above is done:\n  ${cursorLine(read.list, newest, today)}`,
  )

  const stale = staleLinks(read.list, cars)
  console.log(`\n${stale.length} cars on sale link a page no longer sold\n`)
  for (const { car, linked, newer } of stale) {
    console.log(
      `${car.label}  ${car.evDatabaseUrl}\n    ${linked?.availability ?? 'not on the list'}${newer.length > 0 ? `\n    same name, still sold: ${newer.map((row) => row.url).join(', ')}` : ''}\n`,
    )
  }
}

main().catch((error: unknown) => {
  console.error(error)
  process.exitCode = 1
})
