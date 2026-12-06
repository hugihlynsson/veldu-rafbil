import type { Car } from '@/modules/data/cars'
import { carSlug } from '@/modules/data/getCarId'

export const CAR_PATH = '/bill'
export const COMPARISON_PATH = '/samanburdur'

// A link to a comparison takes prefetch={false}. The page is rendered for each
// request and has no loading boundary, so a prefetch fetches its route and
// none of its content: two function calls for each link that comes into view,
// and a tap that fetches the whole page anyway
export const comparisonPath = (slugs: ReadonlyArray<string>): string =>
  [COMPARISON_PATH, ...slugs].join('/')

export const comparisonPathOf = (compared: ReadonlyArray<Car>): string =>
  comparisonPath(compared.map(carSlug))

export const carPath = (slug: string): string => `${CAR_PATH}/${slug}`

// Each car a comparison can add multiplies its addresses, and crawlers that
// followed every one fetched hundreds of thousands of pages a month. Pairs are
// crawled; robots.txt keeps crawlers off larger ones, and a link to one tells
// them not to follow it.
export const MAX_CRAWLED_COMPARED = 2

export const comparisonLinkRel = (
  compared: ReadonlyArray<unknown>,
): 'nofollow' | undefined =>
  compared.length > MAX_CRAWLED_COMPARED ? 'nofollow' : undefined

/** One car's review, which the sheet over the list fetches as it opens */
export const carReviewPath = (slug: string): string =>
  `${carPath(slug)}/umsogn.json`

/** The page about these cars: one car's own, or a comparison of several */
export const pagePath = (slugs: ReadonlyArray<string>): string => {
  const [only] = slugs
  return only && slugs.length === 1 ? carPath(only) : comparisonPath(slugs)
}

export const carPathOf = (car: Car): string => pagePath([carSlug(car)])

/** Where the share image for the list is drawn */
export const LIST_SHARE_IMAGE_PATH = '/mynd'

/** Where the share image for the page about these cars is drawn */
export const shareImagePath = (slugs: ReadonlyArray<string>): string =>
  ['/mynd', ...pagePath(slugs).split('/').slice(1)].join('/')

export const shareImageSize = { width: 1200, height: 630 }
