/**
 * The widths next/image may ask for. Every photo is rendered at each of them
 * before a build, by scripts/render-photos.ts, so one more adds a file per
 * photo.
 */
export const deviceSizes = [
  540, // Screen wider than 1024px @1x
  828, // DPR2 phones and tablets, which otherwise round up to 1080
  1080, // Screen wider than 1024px @2x
  1180, // 390pt iPhones (12-14, 16e) and 393pt ones (14 Pro, 15, 16)
  1320, // iPhone 16 Pro Max
  1920, // A car page's 960px photo @2x, and the photos' own width
]

// The two widths either side of MiniCar's 120px box, which is all that reads
// this list but the smaller thumbnails on a car's page and in the comparison
// tray
export const imageSizes = [128, 256]

export const photoWidths = [...imageSizes, ...deviceSizes]
