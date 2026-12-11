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
import { fetchList, type ListRow } from './evDatabaseList'
import { newSince, readCursor, staleLinks, standingOf } from './evDatabaseNew'

const sourcesFile = path.join(
  import.meta.dirname,
  '../.claude/skills/update-new-cars/sources.md',
)

const since = (): number => {
  const given = process.argv[2]
  if (given) return Number(given)
  const cursor = readCursor(readFileSync(sourcesFile, 'utf8'))
  if (cursor === undefined) {
    throw new Error(
      `No "Checked up to id <n>" in ${path.relative(process.cwd(), sourcesFile)}; name an id to start after`,
    )
  }
  return cursor
}

const describe = (row: ListRow): string => {
  const prices = Object.entries(row.prices)
    .map(
      ([country, { price, status }]) =>
        `${price} ${country.toUpperCase()}${status === 'current' ? '' : ` (${status})`}`,
    )
    .join(' · ')
  return `${row.id}  ${row.name}  ${row.url}\n    ${row.availability ?? 'no availability given'}${prices ? `  ${prices}` : ''}`
}

const main = async () => {
  const after = since()
  const read = await fetchList()
  if ('error' in read) throw new Error(`Could not read the list: ${read.error}`)

  const added = newSince(read.list, after)
  console.log(`\n${added.length} added since id ${after}\n`)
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
  if (added.length > 0) {
    console.log(`Newest id: ${added[0]!.id}, for the cursor once they are done`)
  }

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
