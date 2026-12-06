import { describe, expect, it } from 'vitest'

import { fixedText, numberText, precisionText } from './decimalText'

describe('fixedText', () => {
  it.each([
    [8.8, 1, '8,8'],
    [7, 1, '7,0'],
    [3.25, 2, '3,25'],
    [12, 0, '12'],
  ])('writes %s to %s digits as %s', (value, digits, text) => {
    expect(fixedText(value, digits)).toBe(text)
  })
})

describe('precisionText', () => {
  it.each([
    [11.8, '11,8'],
    [3, '3,00'],
    [17.5, '17,5'],
    [120, '120'],
  ])('writes %s as %s', (value, text) => {
    expect(precisionText(value, 3)).toBe(text)
  })
})

describe('numberText', () => {
  it.each([
    [94.9, '94,9'],
    [77, '77'],
    [12.25, '12,25'],
  ])('writes %s as %s', (value, text) => {
    expect(numberText(value)).toBe(text)
  })
})
