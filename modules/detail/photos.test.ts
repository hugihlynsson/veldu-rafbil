import { describe, expect, it } from 'vitest'

import { photoKinds, photosNeededAt, photosOf } from './photos'

const car = { label: 'Kia EV3', heroImageName: 'kia-ev3' }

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
})

describe('the photos a strip needs', () => {
  it.each([
    ['only the first before anyone moves', 0, 1],
    ['only the first as Safari bounces past it', -0.2, 1],
    ['the third as a swipe to the second sets off', 0.1, 3],
    ['the third and no more at the second', 1, 3],
    ['no more for a rounding error past the second', 1.0004, 3],
    ['the fourth as a swipe to the third sets off', 1.1, 4],
  ])('are %s', (_, position, count) => {
    expect(photosNeededAt(position)).toBe(count)
  })
})
