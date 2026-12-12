import type { Car } from '@/modules/data/cars'
import { evDatabaseId, folded, type ListRow } from './evDatabaseList'

// Whole words only, so the Kia EV3 is not taken for an EV
const startsWithWords = (name: string, words: string): boolean => {
  const whole = folded(name)
  const prefix = folded(words)
  return (
    whole.startsWith(prefix) &&
    !/^[\p{L}\p{N}]/u.test(whole.slice(prefix.length))
  )
}

// Makes the site names otherwise: its Range Rovers are Land Rovers, which the
// same importer sells
const siteMakes: Readonly<Record<string, string>> = {
  'Range Rover': 'Land Rover',
}

/**
 * How far the last run went: the newest id it checked, and the ids below it
 * that were not on the list yet. The site numbers a page when it creates it
 * and lists it when it publishes it, so a page can appear below the newest id
 * long after; on 2026-12-11 some 80 of the 200 ids under the newest were
 * missing.
 */
export interface Cursor {
  id: number
  unseen: number[]
}

const rangePattern = /(\d+)(?:[–-](\d+))?/g

/** The cursor as sources.md writes it */
export const readCursor = (sources: string): Cursor | undefined => {
  const line = sources.match(/Checked up to id (\d+)[^\n]*/)
  if (!line) return undefined
  const unseenText = line[0].split('not yet listed:')[1] ?? ''
  const unseen = [...unseenText.matchAll(rangePattern)].flatMap(
    ([, from, to]) => {
      const start = Number(from)
      const end = Number(to ?? from)
      return Array.from({ length: end - start + 1 }, (_, i) => start + i)
    },
  )
  return { id: Number(line[1]), unseen }
}

// A missing id this far under the newest is taken to be gone for good, so the
// line stays short
const UNSEEN_WINDOW = 200

const ranges = (ids: number[]): string =>
  ids
    .reduce<number[][]>((runs, id) => {
      const last = runs.at(-1)
      if (last && id === last.at(-1)! + 1) last.push(id)
      else runs.push([id])
      return runs
    }, [])
    .map((run) => (run.length === 1 ? `${run[0]}` : `${run[0]}–${run.at(-1)}`))
    .join(', ')

/** The line to put in sources.md once every car a run listed is done */
export const cursorLine = (
  list: ReadonlyMap<string, ListRow>,
  newest: number,
  date: string,
): string => {
  const unseen = Array.from(
    { length: UNSEEN_WINDOW },
    (_, i) => newest - UNSEEN_WINDOW + i,
  ).filter((id) => id > 0 && !list.has(String(id)))
  return `Checked up to id ${newest} on ${date}${unseen.length > 0 ? `; not yet listed: ${ranges(unseen)}` : ''}.`
}

/** The cars added since the cursor, or published under it since, newest first */
export const newSince = (
  list: ReadonlyMap<string, ListRow>,
  cursor: Cursor,
): ListRow[] => {
  const unseen = new Set(cursor.unseen)
  return [...list.values()]
    .filter((row) => Number(row.id) > cursor.id || unseen.has(Number(row.id)))
    .sort((a, b) => Number(b.id) - Number(a.id))
}

/**
 * Whether the list read is the whole front page: a page that answers but is
 * not the list (a bot check, changed markup) parses to few rows or none, and
 * would show every car as new to none and every link as stale.
 */
export const isWhole = (
  list: ReadonlyMap<string, ListRow>,
  cars: ReadonlyArray<Car>,
): boolean => {
  const linked = cars.flatMap((car) => {
    const id = car.evDatabaseUrl && evDatabaseId(car.evDatabaseUrl)
    return id ? [id] : []
  })
  return linked.filter((id) => list.has(id)).length > linked.length / 2
}

export type Standing =
  | { kind: 'linked'; cars: Car[] }
  | { kind: 'same model'; cars: Car[] }
  | { kind: 'make listed' }
  | { kind: 'make not listed' }

/**
 * What the car list already has of a car on the site: the cars linking its
 * page, else those of the same make and model, else whether the make is on
 * the list at all. A hint for where to look, not a verdict: the site and the
 * list name some models differently (Renault 4 against R4 E-Tech).
 */
export const standingOf = (
  row: ListRow,
  cars: ReadonlyArray<Car>,
): Standing => {
  const linking = cars.filter(
    (car) => car.evDatabaseUrl && evDatabaseId(car.evDatabaseUrl) === row.id,
  )
  if (linking.length > 0) return { kind: 'linked', cars: linking }
  const sameModel = cars.filter((car) =>
    startsWithWords(row.name, `${car.make} ${car.model}`),
  )
  if (sameModel.length > 0) return { kind: 'same model', cars: sameModel }
  return cars.some((car) =>
    startsWithWords(row.name, siteMakes[car.make] ?? car.make),
  )
    ? { kind: 'make listed' }
    : { kind: 'make not listed' }
}

export interface StaleLink {
  car: Car
  /** The row its link names, or none where the list does not carry it */
  linked?: ListRow
  /** Pages of the same name the site still sells */
  newer: ListRow[]
}

const discontinued = (row: ListRow) =>
  row.availability?.startsWith('Discontinued') ?? false

/**
 * The cars on sale here whose ev-database page the site has marked
 * discontinued or no longer lists, each with the pages of the same name it
 * still sells. A newer page is only a candidate: the link moves to it only if
 * the Icelandic seller's figures are that page's, as the skill says.
 */
export const staleLinks = (
  list: ReadonlyMap<string, ListRow>,
  cars: ReadonlyArray<Car>,
): StaleLink[] =>
  cars.flatMap((car) => {
    const id = car.evDatabaseUrl && evDatabaseId(car.evDatabaseUrl)
    if (!id) return []
    const linked = list.get(id)
    if (linked && !discontinued(linked)) return []
    const newer = linked
      ? [...list.values()].filter(
          (row) =>
            Number(row.id) > Number(id) &&
            !discontinued(row) &&
            folded(row.name) === folded(linked.name),
        )
      : []
    return [{ car, linked, newer }]
  })
