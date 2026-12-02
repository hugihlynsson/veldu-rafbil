import { describe, expect, it } from 'vitest'

import { getFiltersFromQuery, searchWithFilters } from './query'

const queryOf = (search: string) =>
  Object.fromEntries(new URLSearchParams(search))

describe('searchWithFilters', () => {
  it('puts the filters in place of the ones the list was left with', () => {
    const search = searchWithFilters('?verd=6000000&saeti=7', { range: 600 })
    expect(getFiltersFromQuery(queryOf(search))).toEqual({ range: 600 })
  })

  it('keeps the sorting and the view', () => {
    const search = searchWithFilters(
      '?radaeftir=draegni&ofugt=true&verd=6000000',
      {
        range: 600,
      },
    )
    expect(queryOf(search)).toMatchObject({
      radaeftir: 'draegni',
      ofugt: 'true',
    })
    expect(queryOf(search)).not.toHaveProperty('verd')
  })

  it('reads as the plain list without filters or anything else', () => {
    expect(searchWithFilters('?verd=6000000', {})).toBe('')
    expect(searchWithFilters('', {})).toBe('')
  })
})
