import cars from '@/modules/data/cars'
import carFilter from '@/modules/list/carFilter'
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
import { MAX_LIST_QUERY, type ChatMessage } from './message'

// As Next hands a page its query: a key given twice is a list
const queryOf = (text: string): SearchParams => {
  const query: SearchParams = {}
  for (const [key, value] of new URLSearchParams(text.trim())) {
    const before = query[key]
    query[key] = before === undefined ? value : [before, value].flat()
  }
  return query
}

/**
 * The query of a [listi:…] marker as the list will read it, or nothing if any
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
  const list = serializeFilters(filters).replace(/^\?/, '')
  return list.length <= MAX_LIST_QUERY ? list : undefined
}

/** The filters of a stored list, as the list will apply them */
export const readStoredList = (list: string): Filters | undefined => {
  const filters = getFiltersFromQuery(queryOf(list))
  return Object.keys(filters).length > 0 ? filters : undefined
}

export interface AnswerList {
  filters: Filters
  /** The list's own count, never the model's */
  count: number
}

/**
 * The list an answer offers to open, read again on arrival as the stored
 * metadata comes back from the browser. Nothing when it holds no more cars
 * than the answer's own cards, which it would only repeat.
 */
export const getAnswerList = (message: ChatMessage): AnswerList | undefined => {
  const list = message.role === 'assistant' ? message.metadata?.list : undefined
  const filters = list ? readStoredList(list) : undefined
  if (!filters) return undefined
  const count = cars.filter(carFilter(filters)).length
  return count > getAnswerCars(message).length ? { filters, count } : undefined
}
