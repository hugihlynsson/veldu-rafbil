/**
 * The widths next/image may ask for. Every photo is rendered at each of them
 * before a build, by scripts/render-photos.ts, so one more adds a file per
 * photo. Where they sit matters more than how many there are: two more, for
 * the gaps under 540 and 828, would save under 1% of what visitors download.
 * No screen asks for more than 2x, which upTo2x.ts sees to.
 */
export const deviceSizes = [
  540, // Screen wider than 1024px @1x
  828, // Phones up to 414pt, and tablets, which otherwise round up to 1082
  1082, // Screen wider than 1024px @2x, and the largest phones
  // Nothing between, though the sheet on an upright iPad would take 1320 and a
  // car page's photo on a laptop at 125% would take 1206: the two were a third
  // of all the photos' bytes, for few others
  1920, // A car page's 944px photo and the sheet's 960px @2x, and the photos' own width
]

// The two widths either side of MiniCar's 120px box, which is all that reads
// this list but the smaller thumbnails on a car's page and in the comparison
// tray
export const imageSizes = [128, 256]

export const photoWidths = [...imageSizes, ...deviceSizes]
