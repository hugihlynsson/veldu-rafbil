import cars, { type Car } from '@/modules/data/cars'
import carFilter from '@/modules/list/carFilter'
import { liftMakes } from '@/modules/list/makes'
import {
  filterUrlKeys,
  type FilterKey,
  type Filters,
} from '@/modules/list/filters'
import {
  getFiltersFromQuery,
  serializeFilters,
  type SearchParams,
} from '@/modules/list/query'
import { getAnswerCars } from './cars'
import { MAX_LIST_QUERY } from './answerMarkers'
import type { ChatMessage } from './message'

// As Next hands a page its query: a key given twice is a list. Without a
// prototype, so a `__proto__` key is a key like any other
const queryOf = (text: string): SearchParams => {
  const query: SearchParams = Object.create(null)
  for (const [key, value] of new URLSearchParams(text.trim())) {
    const before = query[key]
    query[key] = before === undefined ? value : [before, value].flat()
  }
  return query
}

/**
 * The query of a [list:…] marker as the list will read it, or nothing if any
 * key in it does not read as a filter. Whole or not at all: a price the
 * parser dropped would offer every car at any price under an answer about
 * the cheap ones.
 */
export const readListMarker = (marker: string): string | undefined => {
  const query = queryOf(marker)
  const filters = getFiltersFromQuery(query)
  const read = new Set(
    (Object.keys(filters) as FilterKey[]).map((key) => filterUrlKeys[key]),
  )
  const keys = Object.keys(query)
  if (keys.length === 0 || keys.some((key) => !read.has(key))) return undefined
  const list = serializeFilters(liftMakes(filters)).replace(/^\?/, '')
  return list.length > 0 && list.length <= MAX_LIST_QUERY ? list : undefined
}

/**
 * The filters of a stored list, as the list will apply them: a make named
 * where a name goes is lifted to the make filter there, which matches other
 * cars, so the count and the event would otherwise not be the list's
 */
export const readStoredList = (list: string): Filters | undefined => {
  const filters = liftMakes(getFiltersFromQuery(queryOf(list)))
  return Object.keys(filters).length > 0 ? filters : undefined
}

export interface AnswerList {
  filters: Filters
  /** The list's own count, never the model's */
  count: number
}

/**
 * The list an answer offers to open, read again on arrival as the stored
 * metadata comes back from the browser. Nothing when every car it holds is
 * among the answer's own cards, which it would only repeat: the cards are the
 * model's pick, and need not be the list's cars at all.
 */
export const getAnswerList = (message: ChatMessage): AnswerList | undefined => {
  const list = message.role === 'assistant' ? message.metadata?.list : undefined
  const filters = list ? readStoredList(list) : undefined
  if (!filters) return undefined
  const listed = cars.filter(carFilter(filters))
  const shown = new Set(getAnswerCars(message).map(({ id }) => id))
  return listed.some(({ id }) => !shown.has(id))
    ? { filters, count: listed.length }
    : undefined
}

/** Whether the list holds every one of these cars, as by the filters alone */
export const listHolds = (
  list: AnswerList,
  someCars: ReadonlyArray<Car>,
): boolean => someCars.every(carFilter(list.filters))
