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

/**
 * The filters an answer offers to open the list with, read again on arrival
 * as the stored metadata comes back from the browser
 */
export const getAnswerList = (message: ChatMessage): Filters | undefined => {
  const list = message.role === 'assistant' ? message.metadata?.list : undefined
  if (!list) return undefined
  const filters = getFiltersFromQuery(queryOf(list))
  return Object.keys(filters).length > 0 ? filters : undefined
}
