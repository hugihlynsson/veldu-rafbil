import { useSyncExternalStore } from 'react'

import type { Filters } from '@/modules/list/filters'

const STORAGE_KEY = 'veldu-rafbil-list-search'

/**
 * Keeps the list's sort, filters and view as someone leaves it for a car's
 * page, so the way back is to the list they left. In this tab only: a page
 * opened from a link someone sent goes back to the plain list.
 */
export const rememberListSearch = (search: string) => {
  try {
    sessionStorage.setItem(STORAGE_KEY, search)
  } catch {
    // Without storage the way back is the plain list, which is fine
  }
}

const readListSearch = (): string => {
  try {
    const search = sessionStorage.getItem(STORAGE_KEY)
    return search?.startsWith('?') ? search : ''
  } catch {
    return ''
  }
}

const readListHref = (): string => `/${readListSearch()}`

/**
 * The list as it was left, with these filters in place of its own. Fetches
 * the query module on the way, which no page loads up front.
 */
export const filteredListHref = async (filters: Filters): Promise<string> => {
  const { searchWithFilters } = await import('@/modules/list/query')
  return `/${searchWithFilters(readListSearch(), filters)}`
}

const noSubscription = () => () => {}

/** The list as it was left; the plain list on the server and until hydrated */
export const useListHref = (): string =>
  useSyncExternalStore(noSubscription, readListHref, () => '/')
