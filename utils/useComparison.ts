import { useSyncExternalStore } from 'react'

import cars, { type Car } from '@/modules/data/cars'
import { MAX_COMPARED } from '@/modules/detail/comparison'
import {
  readStoredIds,
  subscribeToStoredIds,
  writeStoredIds,
} from './comparisonStore'

const carsById = new Map(cars.map((car) => [car.id, car]))
const none: Car[] = []

// The snapshot has to be the same array until the selection changes, or
// useSyncExternalStore renders without end
let cached: { raw: string | null; cars: Car[] } = { raw: null, cars: none }

const read = (): Car[] => {
  const raw = readStoredIds()
  if (raw === cached.raw) return cached.cars

  let ids: unknown = []
  try {
    ids = raw ? JSON.parse(raw) : []
  } catch {}

  // A car can leave the list while it waits here
  const selected = Array.isArray(ids)
    ? ids.flatMap((id) => carsById.get(id) ?? []).slice(0, MAX_COMPARED)
    : none
  cached = { raw, cars: selected.length > 0 ? selected : none }
  return cached.cars
}

const write = (selected: ReadonlyArray<Car>) =>
  writeStoredIds(selected.map((car) => car.id))

/**
 * Puts a car in the tray or takes it out, and says which and how many the tray
 * holds after; nothing, for a full tray, which takes no more. It reads the
 * tray rather than a render's view of it, so it stays one function for every
 * card and a tap re-renders only the card it changed.
 */
export const toggleComparedCar = (
  car: Car,
): { added: boolean; count: number } | undefined => {
  const selected = read()
  const added = !selected.includes(car)
  if (added && selected.length >= MAX_COMPARED) return undefined
  const next = added
    ? [...selected, car]
    : selected.filter((other) => other !== car)
  write(next)
  return { added, count: next.length }
}

/** Puts a car in the tray, and leaves one already there in it */
export const addComparedCar = (car: Car) =>
  read().includes(car) ? undefined : toggleComparedCar(car)

/**
 * The cars picked to compare, kept in this browser so the tray survives a
 * reload. Empty in the server's render and the hydration after it, as the
 * server has no way to know them.
 */
const useComparison = () => {
  const selected = useSyncExternalStore(subscribeToStoredIds, read, () => none)

  const isSelected = (car: Car) => selected.includes(car)
  const isFull = selected.length >= MAX_COMPARED

  const remove = (car: Car) => write(selected.filter((other) => other !== car))

  return { selected, isSelected, isFull, remove }
}

export default useComparison
