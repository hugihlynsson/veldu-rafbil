import { describe, expect, it } from 'vitest'

import { escapeRegExp } from './escapeRegExp'

describe('escapeRegExp', () => {
  const special = String.raw`ID.4 (Pro) [x]+? ^$ {1} a|b \d *`

  it('matches every character literally', () => {
    expect(new RegExp(`^${escapeRegExp(special)}$`).test(special)).toBe(true)
    expect(new RegExp(escapeRegExp('ID.4')).test('ID-4')).toBe(false)
  })

  // The `u` flag refuses an escape of a character that needs none
  it('stays valid under the u flag', () => {
    expect(new RegExp(`^${escapeRegExp(special)}$`, 'u').test(special)).toBe(
      true,
    )
  })
})
