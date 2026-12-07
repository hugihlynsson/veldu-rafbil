import { describe, expect, it } from 'vitest'

import { activeChips, filterChipText } from './filterChips'

describe('activeChips', () => {
  it('stands the chips in their order, whatever order the filters came in', () => {
    expect(
      activeChips({ availability: 'available', seats: 7, name: ['Kia'] }).map(
        ({ name }) => name,
      ),
    ).toEqual(['name', 'seats', 'availability'])
  })

  it('leaves the makes to the row', () => {
    expect(
      activeChips({ make: ['Kia'], seats: 7 }).map(({ name }) => name),
    ).toEqual(['seats'])
  })
})

describe('filterChipText', () => {
  it('writes a price the way the list does', () => {
    expect(filterChipText('price', 6_500_000)).toEqual({
      label: 'Verð:',
      value: '↓6.500.000 kr.',
      removeLabel: 'Fjarlægja verðsíu: hámark 6.500.000 kr.',
    })
  })

  it('writes towing in kg with a thousands dot', () => {
    expect(filterChipText('towing', 1500)).toEqual({
      label: 'Dráttargeta:',
      value: '↑1.500 kg',
      removeLabel: 'Fjarlægja dráttargetusíu: lágmark 1.500 kg',
    })
  })

  it('writes ground clearance in mm', () => {
    expect(filterChipText('groundClearance', 180)).toEqual({
      label: 'Veghæð:',
      value: '↑180 mm',
      removeLabel: 'Fjarlægja veghæðarsíu: lágmark 180 mm',
    })
    // The URL is not bounded, and a number in the list takes a thousands dot
    expect(filterChipText('groundClearance', 1500).value).toBe('↑1.500 mm')
  })

  it('writes an acceleration to one decimal', () => {
    expect(filterChipText('acceleration', 7).value).toBe('↓7,0 s')
  })

  it('writes a fast charge with a decimal comma', () => {
    expect(filterChipText('fastcharge', 12.5).value).toBe('↑12,5 km/mín')
  })
})
