import type { Page } from 'playwright-core'
// `expect` comes from each test, as those run at once cannot share one
import { describe, it } from 'vitest'

import cars, { carWithSlug } from '@/modules/data/cars'
import { carPathOf, comparisonPathOf } from '@/modules/detail/paths'
import { photosOf } from '@/modules/detail/photos'
import { serializeView } from '@/modules/list/query'
import { days } from '@/modules/news/feed'
import { NEWS_PATH, newsDayPath } from '@/modules/news/paths'
import { photoWidths } from '@/modules/photos/photoWidths'
import { onPage } from './onPage'

// A `sizes` that no longer matches the layout, or a width that no longer
// matches a phone, shows nowhere: the photo is only soft, or twice the download

const screens = {
  'a 360pt Android': [360, 800, 3],
  'a 375pt iPhone @2x': [375, 667, 2],
  'a 384pt Android': [384, 832, 2.8125],
  'a 384pt Android @3.75': [384, 824, 3.75],
  'a 390pt iPhone': [390, 844, 3],
  'a 402pt iPhone': [402, 874, 3],
  'a 412pt Android': [412, 915, 2.625],
  'a 440pt iPhone': [440, 956, 3],
  'a tablet': [820, 1180, 2],
  'a dense tablet': [800, 1280, 3],
  'a laptop': [1440, 900, 2],
  'a laptop zoomed to 110%': [1309, 818, 2.2],
  'a dense laptop': [1280, 800, 2.5],
  'a desktop': [1920, 1080, 1],
} as const

// A day's one new car has a larger photo than two or more do
const loneCarDay = days.find(
  ({ items }) => items.added.length === 1 && carWithSlug(items.added[0]!.slug),
)!

// Often a new car, and there may be none
const onePhotoCar = cars.find((car) => photosOf(car).length === 1)

const pages = {
  'the list': '/',
  'the grid': `/${serializeView('grid')}`,
  ...(onePhotoCar && { 'a car with one photo': carPathOf(onePhotoCar) }),
  'a car with several': carPathOf(
    cars.find((car) => photosOf(car).length > 2)!,
  ),
  'a comparison of two': comparisonPathOf(cars.slice(0, 2)),
  'a comparison of three': comparisonPathOf(cars.slice(0, 3)),
  'a comparison of four': comparisonPathOf(cars.slice(0, 4)),
  'the updates': NEWS_PATH,
  'a day with one new car': newsDayPath(loneCarDay.date),
}

const widths = [...photoWidths].sort((a, b) => a - b)

/** The width each photo needs, at 2x and no more, and the one the browser took, near the top */
const photosOn = (page: Page) =>
  page.evaluate(async () => {
    const photos = [...document.images]
      .filter((image) => image.srcset.includes('/photos/'))
      .slice(0, 30)
      .filter((image) => image.getBoundingClientRect().width > 0)
    for (const photo of photos) photo.loading = 'eager'
    await Promise.all(photos.map((photo) => photo.decode()))

    return photos.map((photo) => ({
      needed: photo.offsetWidth * Math.min(devicePixelRatio, 2),
      taken: Number(/\/photos\/(\d+)\//.exec(photo.currentSrc)?.[1]),
    }))
  })

/** Shows the page on another screen, with the photos picked anew for it */
const showOn = async (
  page: Page,
  [width, height, deviceScaleFactor]: (typeof screens)[keyof typeof screens],
) => {
  const devtools = await page.context().newCDPSession(page)
  await devtools.send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor,
    // Draws the scrollbar over the page, as phones and tablets do; on Linux it
    // would take 15px from every photo
    mobile: width < 1024,
  })
  await page.waitForFunction(
    // Chrome rounds the ratio to a float, which 2.2 is not
    ([width, ratio]) =>
      innerWidth === width && devicePixelRatio === Math.fround(ratio),
    [width, deviceScaleFactor] as const,
  )
  await page.evaluate(async () => {
    const nextFrame = () => new Promise(requestAnimationFrame)
    await nextFrame()
    await nextFrame()
    // Chrome keeps to a larger photo it already has, so none may have the
    // address it had on the last screen
    for (const image of document.images) {
      image.srcset = image.srcset.replaceAll(
        /\.webp(\?\d+)?/g,
        `.webp?${innerWidth}`,
      )
    }
  })
}

describe.concurrent('a photo is the smallest that is sharp', () => {
  for (const [name, path] of Object.entries(pages)) {
    // One load for every screen, as loading is most of what this costs
    it(`on ${name}, on every screen`, ({ expect }) =>
      onPage(
        path,
        async (page) => {
          // A card out of view skips its styles, and so has no real width
          await page.addStyleTag({
            content: '* { content-visibility: visible !important }',
          })
          for (const [screen, size] of Object.entries(screens)) {
            await showOn(page, size)
            const photos = await photosOn(page)
            expect(photos.length, screen).toBeGreaterThan(0)
            // A box is rounded to a whole pixel, up to three of the screen's
            const wrong = photos.filter(
              ({ needed, taken }) =>
                taken !== widths.find((each) => each >= needed - 2),
            )
            expect.soft(wrong, screen).toEqual([])
          }
        },
        { isMobile: true },
      ))
  }
})
