import { describe, expect, it } from 'vitest'

import { spokenAnswer } from './spokenAnswer'

describe('spokenAnswer', () => {
  it('says a link by its text alone', () => {
    expect(
      spokenAnswer('Skoðaðu [Kia EV4](/bill/kia-ev4-base) hjá *Öskju*.'),
    ).toBe('Skoðaðu Kia EV4 hjá Öskju.')
  })

  it('drops the marks of headings, lists and emphasis', () => {
    expect(spokenAnswer('## Kostir\n\n- **Drægni:** 500 km\n- Verð')).toBe(
      'Kostir\n\nDrægni: 500 km\nVerð',
    )
  })

  it('reads a table a row at a time', () => {
    expect(
      spokenAnswer('| Bíll | Drægni |\n|---|:---:|\n| Kia EV4 | 612 km |'),
    ).toBe('Bíll, Drægni\nKia EV4, 612 km')
  })

  it('leaves plain text alone', () => {
    const text = 'Hann fer 0–100 á 7,7 s - og kostar 6.390.777 kr.'
    expect(spokenAnswer(text)).toBe(text)
  })
})
