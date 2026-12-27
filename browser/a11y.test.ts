import { createRequire } from 'node:module'
import type Axe from 'axe-core'
import {
  chromium,
  type Browser,
  type BrowserContextOptions,
  type Page,
} from 'playwright-core'
import { afterAll, beforeAll, describe, expect, inject, it } from 'vitest'

import cars from '@/modules/data/cars'
import { carPathOf, comparisonPathOf } from '@/modules/detail/paths'
import { serializeFilters } from '@/modules/list/query'
import { frontDays } from '@/modules/news/feed'
import { NEWS_PATH, newsDayPath } from '@/modules/news/paths'

// What a linter cannot see: the page as a browser builds it, and where the
// focus goes. Pages and cars are taken from the data, so an edit to it does
// not break a test.

const axePath = createRequire(import.meta.url).resolve('axe-core/axe.min.js')

const desktop = { viewport: { width: 1280, height: 900 } }
const phone = { viewport: { width: 390, height: 844 }, hasTouch: true }

let browser: Browser

beforeAll(async () => {
  // The Chrome already on the machine, as it is on GitHub's, so none is
  // downloaded
  browser = await chromium.launch({ channel: 'chrome', timeout: 60_000 })
})
afterAll(() => browser.close())

/** Runs a test on a page of its own, closed after it */
const onPage = async (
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

const violations = async (page: Page) => {
  await page.addScriptTag({ path: axePath })
  return page.evaluate(async () => {
    const { axe } = globalThis as unknown as { axe: typeof Axe }
    const results = await axe.run(
      // The list's first cards stand for the rest. Out of view a card skips
      // its styles too, and axe reads its links as the browser's own blue
      { exclude: ['article:nth-of-type(n+3)'] },
      {
        runOnly: [
          'wcag2a',
          'wcag2aa',
          'wcag21a',
          'wcag21aa',
          'wcag22aa',
          'best-practice',
        ],
      },
    )
    return results.violations.map(
      ({ id, nodes }) => `${id}: ${nodes.map(({ html }) => html).join('\n')}`,
    )
  })
}

const focusedName = (page: Page) =>
  page.evaluate(() => {
    const element = document.activeElement
    return element === document.body
      ? 'nothing'
      : (element?.getAttribute('aria-label') ?? element?.textContent)
  })

const pages = {
  'the list': '/',
  'a filtered list': `/${serializeFilters({ range: 300, seats: 5 })}`,
  'a car': carPathOf(cars[0]!),
  'a comparison': comparisonPathOf(cars.slice(0, 3)),
  'the updates': NEWS_PATH,
  'a day of updates': newsDayPath(frontDays[0]!.date),
  'a page that is not there': '/ekki-til',
}

describe.concurrent('axe finds nothing on', () => {
  for (const [name, path] of Object.entries(pages)) {
    it(`${name}, on a desktop in light`, () =>
      onPage(path, async (page) => {
        expect(await violations(page)).toEqual([])
      }))

    it(`${name}, on a phone in dark`, () =>
      onPage(
        path,
        async (page) => {
          expect(await violations(page)).toEqual([])
        },
        { ...phone, colorScheme: 'dark' },
      ))
  }
})

describe.concurrent('a dialog', () => {
  const dialogs = {
    'the search': (page: Page) =>
      page.getByRole('button', { name: 'Leita', exact: true }),
    'every make': (page: Page) =>
      page.getByRole('button', { name: /merki, sýna öll$/ }),
    'a car': (page: Page) => page.locator('article h2 a').first(),
  }

  for (const [name, opener] of Object.entries(dialogs)) {
    it(`with ${name} passes axe, and hands the focus back`, () =>
      onPage('/', async (page) => {
        await opener(page).focus()
        const opened = await focusedName(page)
        await page.keyboard.press('Enter')
        await page.locator('dialog[data-state=visible]').waitFor()
        expect(await violations(page)).toEqual([])

        await page.keyboard.press('Escape')
        await page.locator('dialog').waitFor({ state: 'detached' })
        await expect.poll(() => focusedName(page)).toBe(opened)
      }))
  }

  it('says which car a step brought', () =>
    onPage('/', async (page) => {
      await page.locator('article h2 a').first().press('Enter')
      const said = page.locator('dialog > [aria-live]')
      const first = await said.textContent()
      await page.keyboard.press('ArrowRight')
      await expect.poll(() => said.textContent()).not.toBe(first)
    }))
})

describe.concurrent('a control that goes hands the focus on', () => {
  it('from one filter chip to the next, and then to the search', () =>
    onPage(pages['a filtered list'], async (page) => {
      const chips = page.getByRole('button', { name: /, fjarlægja síu$/ })
      const second = await chips.nth(1).getAttribute('aria-label')
      await chips.first().press('Enter')
      await expect.poll(() => chips.count()).toBe(1)
      expect(await focusedName(page)).toBe(second)

      await page.keyboard.press('Enter')
      await expect.poll(() => chips.count()).toBe(0)
      expect(await focusedName(page)).toBe('Leita')
    }))

  it('from one compared car to the next', () =>
    onPage('/', async (page) => {
      const toggles = page.getByRole('button', { name: 'Bera saman' })
      const removers = page.getByRole('button', { name: /úr samanburði$/ })
      for (const index of [0, 1]) {
        await toggles.nth(index).press('Space')
        await expect.poll(() => removers.count()).toBe(index + 1)
      }

      // The tray is reached from the car just picked, not past every other
      await page.keyboard.press('Tab')
      expect(await focusedName(page)).toBe('Fara í samanburðinn')
      await page.keyboard.press('Enter')
      expect(await focusedName(page)).toBe('Samanburður')
      expect(await violations(page)).toEqual([])

      const second = await removers.nth(1).getAttribute('aria-label')
      await removers.first().press('Enter')
      await expect.poll(() => removers.count()).toBe(1)
      expect(await focusedName(page)).toBe(second)
    }))
})

it('keeps the sorting apart at twice the text size', () =>
  onPage(
    '/',
    async (page) => {
      await page.addStyleTag({ content: 'html { font-size: 200% }' })
      const overflowing = await page
        .getByRole('group', { name: 'Raða eftir:' })
        .getByRole('button')
        .evaluateAll((buttons) =>
          buttons
            .filter(({ scrollWidth, clientWidth }) => scrollWidth > clientWidth)
            .map(({ textContent }) => textContent),
        )
      expect(overflowing).toEqual([])
    },
    phone,
  ))
