import {
  chromium,
  type Browser,
  type BrowserContextOptions,
  type Page,
} from 'playwright-core'
import { afterAll, beforeAll, inject } from 'vitest'

const desktop = { viewport: { width: 1280, height: 900 } }
export const phone = { viewport: { width: 390, height: 844 }, hasTouch: true }

let browser: Browser

beforeAll(async () => {
  // The Chrome already on the machine, as it is on GitHub's, so none is
  // downloaded
  browser = await chromium.launch({ channel: 'chrome', timeout: 60_000 })
})
afterAll(() => browser.close())

/** Runs a test on a page of its own, closed after it */
export const onPage = async (
  path: string,
  test: (page: Page) => Promise<void>,
  options: BrowserContextOptions = desktop,
) => {
  const baseURL = inject('baseUrl')
  const context = await browser.newContext({
    baseURL,
    locale: 'is-IS',
    reducedMotion: 'reduce',
    ...options,
  })
  try {
    // Nothing leaves the machine, and nothing here asks a model, which a
    // checkout with keys would be billed for
    await context.route('**/*', (route) => {
      const url = new URL(route.request().url())
      return url.origin === baseURL && !url.pathname.startsWith('/api/')
        ? route.continue()
        : route.abort()
    })
    const page = await context.newPage()
    await page.goto(path)
    // The bar arrives once the page has hydrated
    await page.getByPlaceholder('Spurðu Veldu Rafbíl').waitFor()
    await test(page)
  } finally {
    await context.close()
  }
}
