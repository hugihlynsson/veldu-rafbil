import { eventRows, readBatch } from '@/modules/analytics/events'
import { productEventRateLimit } from '@/modules/rateLimit'
import {
  deployment,
  ingestAfterResponse,
  invalidBody,
  PRODUCT_EVENTS_DATASET,
  readGuardedBody,
} from '../publicEndpoint'
import { isCrawler } from '@/modules/crawler'

// Vercel's, from the address; anything else in the header is not a country
const countryOf = (request: Request): string | undefined => {
  const country = request.headers.get('x-vercel-ip-country')
  return country && /^[A-Z]{2}$/.test(country) ? country : undefined
}

// One value in every route here, see maxDuration.test.ts
export const maxDuration = 120

/**
 * How the pages are used, a few events at a time. A beacon reads no answer,
 * so there is nothing to send back but whether the batch was taken.
 */
export async function POST(req: Request) {
  // Taken as any batch is, so a crawler learns nothing, and kept out of the
  // counts: one that renders pages is a quarter of the sessions some weeks
  if (isCrawler(req.headers.get('user-agent'))) {
    return new Response(null, { status: 204 })
  }

  const read = await readGuardedBody(req, productEventRateLimit)
  if (read instanceof Response) return read

  const batch = readBatch(read.body)
  if (!batch) return invalidBody()

  const receipt = {
    receivedAt: Date.now(),
    country: countryOf(req),
    ...deployment(),
  }
  ingestAfterResponse(PRODUCT_EVENTS_DATASET, () => eventRows(batch, receipt))

  return new Response(null, { status: 204 })
}
