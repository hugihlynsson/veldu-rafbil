import type { Car } from '@/modules/data/cars'
import { evDatabaseId, type ListRow } from './evDatabaseList'

// ev-database writes names in ASCII ("Citroen e-C5"), where the car list
// keeps the accents ("Citroën ë-C5")
const folded = (text: string): string =>
  text
    .normalize('NFKD')
    .replace(/\p{Mark}/gu, '')
    .toLowerCase()
    .trim()

// Whole words only, so the Kia EV3 is not taken for an EV
const startsWithWords = (name: string, words: string): boolean => {
  const whole = folded(name)
  const prefix = folded(words)
  return (
    whole.startsWith(prefix) &&
    !/^[\p{L}\p{N}]/u.test(whole.slice(prefix.length))
  )
}

/** Where the cursor in sources.md stands: the last id a run went through */
export const readCursor = (sources: string): number | undefined => {
  const id = sources.match(/Checked up to id (\d+)/)?.[1]
  return id ? Number(id) : undefined
}

/**
 * The cars added since a run went through `since`, newest first. The site
 * numbers its pages as it adds them, a new page for a car already listed
 * included, so a higher id is a newer entry.
 */
export const newSince = (
  list: ReadonlyMap<string, ListRow>,
  since: number,
): ListRow[] =>
  [...list.values()]
    .filter((row) => Number(row.id) > since)
    .sort((a, b) => Number(b.id) - Number(a.id))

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
  return cars.some((car) => startsWithWords(row.name, car.make))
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
