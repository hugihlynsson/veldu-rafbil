import { describe, expect, it } from 'vitest'

import { upTo2x } from './upTo2x'

const given =
  '(max-width: 767px) 100vw, (max-width: 1023px) calc(50vw - 40px), 392px'

describe('upTo2x', () => {
  it('scales each entry down on a 3x screen, under its own condition', () => {
    expect(upTo2x(given)).toContain(
      [
        '(min-resolution: 3dppx) and (max-width: 767px) calc(100vw * 0.6666)',
        '(min-resolution: 3dppx) and (max-width: 1023px) calc((50vw - 40px) * 0.6666)',
        '(min-resolution: 3dppx) calc(392px * 0.6666)',
      ].join(', '),
    )
  })

  // The first that matches wins
  it('asks for the densest screens first', () => {
    const asked = [...upTo2x(given).matchAll(/([\d.]+)dppx/g)].map(
      ([, ratio]) => Number(ratio),
    )
    expect(asked.length).toBeGreaterThan(0)
    expect(asked).toEqual([...asked].sort((a, b) => b - a))
  })

  it.each([2.2, 2.25, 2.5, 2.625, 2.75, 2.8125, 3, 3.5, 3.75, 4])(
    'asks for 2x and no more at %d',
    (ratio) => {
      const share = Number(
        upTo2x('128px')
          .split(', ')
          .find((entry) => entry.startsWith(`(min-resolution: ${ratio}dppx)`))
          ?.match(/\* ([\d.]+)\)$/)?.[1],
      )
      expect(128 * share * ratio).toBeLessThanOrEqual(256)
      expect(128 * share * ratio).toBeGreaterThan(255.9)
    },
  )

  // Next works out which widths to offer from its bare `vw`
  it('ends with the entries as given', () => {
    expect(upTo2x(given).endsWith(`, ${given}`)).toBe(true)
  })
})
