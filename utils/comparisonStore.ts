import { MAX_COMPARED } from '@/modules/detail/comparison'

// Ids only, apart from useComparison, which maps them to cars: a page that
// only fills the tray for the list, like a comparison, then never loads every
// car to do it

const STORAGE_KEY = 'veldu-rafbil-comparison'

const listeners = new Set<() => void>()

// Where the selection lasts until the page is left, once storage has refused
// a write: what it still holds is older, so it is not read again until a
// write succeeds
let unstored: { raw: string | null } | undefined

/** The picked cars' ids as a JSON array, as stored, or null for none */
export const readStoredIds = (): string | null => {
  if (unstored) return unstored.raw
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    // Private mode can make even reading throw
    return null
  }
}

export const writeStoredIds = (ids: ReadonlyArray<string>) => {
  const raw = ids.length > 0 ? JSON.stringify(ids) : null
  try {
    if (raw === null) localStorage.removeItem(STORAGE_KEY)
    else localStorage.setItem(STORAGE_KEY, raw)
    unstored = undefined
  } catch {
    unstored = { raw }
  }
  for (const listener of listeners) listener()
}

export const subscribeToStoredIds = (listener: () => void) => {
  listeners.add(listener)
  // Another tab picking a car is this tab's selection too
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) listener()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

/** Puts these cars in the tray on the list, in place of what was there */
export const setComparedCars = (selected: ReadonlyArray<{ id: string }>) =>
  writeStoredIds(selected.slice(0, MAX_COMPARED).map((car) => car.id))
