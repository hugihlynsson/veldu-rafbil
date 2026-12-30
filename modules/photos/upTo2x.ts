// The pixel ratios over 2 that screens have, densest first: iPhones are 3,
// laptops 2.25 and 2.5, a 2x one zoomed to 110% is 2.2, and Androids are most
// of the rest. One in between takes the entry under it, and so a little over 2x.
const denseRatios = [4, 3.75, 3.5, 3, 2.8125, 2.75, 2.625, 2.5, 2.25, 2.2]

/**
 * A photo's `sizes` that asks for no more than two pixels to a CSS pixel, as
 * nobody sees more and a phone at 3x would download twice the photo. A dense
 * screen is told the photo is smaller than it is. The entries as given come
 * last, for every other screen, and for Safari before 16, which skips a
 * condition on `resolution`.
 */
export const upTo2x = (sizes: string) => {
  const entries = sizes.split(', ').map((entry) => {
    const [, condition, length = entry] =
      /^(\(max-width: \d+px\)) (.+)$/.exec(entry) ?? []
    return { condition, length: length.replace(/^calc/, '') }
  })

  return [
    ...denseRatios.flatMap((ratio) =>
      entries.map(({ condition, length }) => {
        const media = [`(min-resolution: ${ratio}dppx)`, condition]
        // Down, as a hair over 256 pixels is the next width up
        const share = Math.floor((2 / ratio) * 10_000) / 10_000
        return `${media.filter(Boolean).join(' and ')} calc(${length} * ${share})`
      }),
    ),
    sizes,
  ].join(', ')
}
