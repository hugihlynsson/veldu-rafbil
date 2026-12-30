import { describe, expect, it } from 'vitest'

import cars from '@/modules/data/cars'
import { photoKinds, photosOf } from './photos'

const car = { make: 'Kia', label: 'Kia EV3', heroImageName: 'kia-ev3' }

describe('the photos of a car', () => {
  it('is the front one alone, left to the name under it, when there is no other', () => {
    expect(photosOf(car)).toEqual([
      { kind: 'front', image: 'kia-ev3', alt: '' },
    ])
  })

  it('come in one order, each described', () => {
    const photos = photosOf({
      ...car,
      rearImageName: 'kia-ev3-rear',
      dashboardImageName: 'kia-ev3-dashboard',
    })
    expect(photos.map(({ kind }) => kind)).toEqual(photoKinds)
    expect(photos.map(({ alt }) => alt)).toEqual([
      'Kia EV3 að framan',
      'Mælaborðið í Kia EV3',
      'Kia EV3 að aftan',
    ])
  })

  it('leave out one that is yet to be found', () => {
    const photos = photosOf({ ...car, rearImageName: 'kia-ev3-rear' })
    expect(photos.map(({ kind }) => kind)).toEqual(['front', 'rear'])
  })

  it('each carry the credit Tesla asks for, and only its cars do', () => {
    for (const each of cars) {
      const credits = photosOf(each).map(({ credit }) => credit)
      const asked =
        each.make === 'Tesla' ? 'Courtesy of Tesla, Inc.' : undefined
      expect(new Set(credits)).toEqual(new Set([asked]))
    }
  })
})
