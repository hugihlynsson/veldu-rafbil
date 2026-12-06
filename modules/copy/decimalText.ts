// Icelandic writes a fraction after a comma, and groups thousands with the dot
// addDecimalSeparators puts in, so "8.8" would read as a grouped number. By
// hand rather than toLocaleString(), which differs between node and a browser.
const decimalText = (fixed: string): string => fixed.replace('.', ',')

/** A figure to the digits after the comma given, trailing zeroes and all */
export const fixedText = (value: number, fractionDigits: number): string =>
  decimalText(value.toFixed(fractionDigits))

/** A figure to the significant figures given, trailing zeroes and all */
export const precisionText = (value: number, digits: number): string =>
  decimalText(value.toPrecision(digits))

/** A figure as written in the data, a fraction or not */
export const numberText = (value: number): string => decimalText(String(value))
