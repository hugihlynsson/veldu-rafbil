/**
 * The widths next/image may ask for. Every photo is rendered at each of them
 * before a build, by scripts/render-photos.ts, so one more adds a file per
 * photo. Where they sit matters more than how many there are: two more, for
 * the gaps under 540 and 828, would save under 1% of what visitors download.
 */
export const deviceSizes = [
  540, // Screen wider than 1024px @1x
  828, // DPR2 phones and tablets, which otherwise round up to 1082
  1082, // Screen wider than 1024px @2x, and 412pt Androids @2.625
  1206, // 402pt iPhones (16 Pro, 17), and the 390pt and 393pt ones
  1320, // iPhone 16 Pro Max
  1920, // A car page's 960px photo @2x, and the photos' own width
]

// The two widths either side of MiniCar's 120px box, which is all that reads
// this list but the smaller thumbnails on a car's page and in the comparison
// tray
export const imageSizes = [128, 256]

export const photoWidths = [...imageSizes, ...deviceSizes]
