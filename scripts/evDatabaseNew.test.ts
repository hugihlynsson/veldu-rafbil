import { describe, expect, it } from 'vitest'

import type { Car } from '@/modules/data/cars'
import type { ListRow } from './evDatabaseList'
import { newSince, readCursor, staleLinks, standingOf } from './evDatabaseNew'

const row = (
  id: number,
  name: string,
  availability = 'Available to order since October 2026',
): ListRow => ({
  id: String(id),
  name,
  url: `https://ev-database.org/car/${id}/${name.replaceAll(' ', '-')}`,
  availability,
  prices: {},
  specs: {},
})

const list = (...rows: ListRow[]) => new Map(rows.map((r) => [r.id, r]))

const car = (make: string, model: string, linkId?: number) =>
  ({
    make,
    model,
    label: `${make} ${model}`,
    evDatabaseUrl: linkId && `https://ev-database.org/car/${linkId}/x`,
  }) as Car

describe('the cursor', () => {
  it('is read from sources.md', () => {
    expect(readCursor('…\nChecked up to id 3912 on 2026-12-11.\n')).toBe(3912)
  })

  it('is missing rather than zero, so a run never lists the whole site', () => {
    expect(readCursor('no cursor here')).toBeUndefined()
  })
})

describe('the cars added since a run', () => {
  it('are those above the cursor, newest first', () => {
    const rows = list(row(3866, 'a'), row(3912, 'b'), row(3838, 'c'))
    expect(newSince(rows, 3838).map((r) => r.id)).toEqual(['3912', '3866'])
  })
})

describe('what the car list has of a car on the site', () => {
  const cars = [
    car('Tesla', 'Model 3', 3842),
    car('Kia', 'EV3'),
    car('Citroën', 'ë-C5 Aircross'),
  ]

  it('is the cars linking its page', () => {
    expect(standingOf(row(3842, 'Tesla Model 3 Premium AWD'), cars)).toEqual({
      kind: 'linked',
      cars: [cars[0]],
    })
  })

  it('is otherwise the cars of the same model, accents aside', () => {
    expect(standingOf(row(3841, 'Tesla Model 3 Performance'), cars)).toEqual({
      kind: 'same model',
      cars: [cars[0]],
    })
    expect(
      standingOf(row(3900, 'Citroen e-C5 Aircross Comfort Range'), cars).kind,
    ).toBe('same model')
  })

  it('matches whole words, so an EV3 is not an EV', () => {
    expect(standingOf(row(3901, 'Kia EV3 Long Range'), cars).kind).toBe(
      'same model',
    )
    expect(standingOf(row(3902, 'Kia EV30'), cars).kind).toBe('make listed')
  })

  it('says whether the make is on the list at all', () => {
    expect(standingOf(row(3903, 'Tesla Cybertruck'), cars).kind).toBe(
      'make listed',
    )
    expect(standingOf(row(3905, 'Zeekr 7X Core RWD'), cars).kind).toBe(
      'make not listed',
    )
  })
})

describe('the cars linking a page no longer sold', () => {
  const gone = 'Discontinued (December 2025 - October 2026)'

  it('leave out a link the site still sells', () => {
    expect(
      staleLinks(list(row(3842, 'Tesla Model 3')), [
        car('Tesla', 'Model 3', 3842),
      ]),
    ).toEqual([])
  })

  it('carry the newer pages of the same name still sold', () => {
    const rows = list(
      row(3331, 'Tesla Model 3 Premium AWD', gone),
      row(3405, 'Tesla Model 3 Premium AWD', gone),
      row(3742, 'Tesla Model 3 Premium AWD', gone),
      row(3842, 'Tesla Model 3 Premium AWD'),
      row(3843, 'Tesla Model Y Premium AWD'),
    )
    const [stale] = staleLinks(rows, [car('Tesla', 'Model 3', 3405)])
    expect(stale?.linked?.id).toBe('3405')
    expect(stale?.newer.map((r) => r.id)).toEqual(['3842'])
  })

  it('include a link the list no longer carries', () => {
    const [stale] = staleLinks(list(), [car('Tesla', 'Model 3', 2188)])
    expect(stale?.linked).toBeUndefined()
    expect(stale?.newer).toEqual([])
  })

  it('skip a car with no link', () => {
    expect(staleLinks(list(), [car('Hongqi', 'EHS5')])).toEqual([])
  })
})
