import { createRequire } from 'node:module'
import type Axe from 'axe-core'
import {
  chromium,
  type Browser,
  type BrowserContextOptions,
  type Page,
} from 'playwright-core'
// `expect` comes from each test, as those run at once cannot share one
import { afterAll, beforeAll, describe, inject, it } from 'vitest'

import cars from '@/modules/data/cars'
import { carPathOf, comparisonPathOf } from '@/modules/detail/paths'
import { serializeFilters } from '@/modules/list/query'
import { photosOf } from '@/modules/detail/photos'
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

// Its page and the sheet show its photos side by side
const photographed = cars.find((car) => photosOf(car).length > 2)!

const pages = {
  'the list': '/',
  'a filtered list': `/${serializeFilters({ range: 300, seats: 5 })}`,
  'a car': carPathOf(cars[0]!),
  'a car with several photos': carPathOf(photographed),
  'a comparison': comparisonPathOf(cars.slice(0, 3)),
  'the updates': NEWS_PATH,
  'a day of updates': newsDayPath(frontDays[0]!.date),
  'a page that is not there': '/ekki-til',
}

describe.concurrent('axe finds nothing on', () => {
  for (const [name, path] of Object.entries(pages)) {
    it(`${name}, on a desktop in light`, ({ expect }) =>
      onPage(path, async (page) => {
        expect(await violations(page)).toEqual([])
      }))

    it(`${name}, on a phone in dark`, ({ expect }) =>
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
    it(`with ${name} passes axe, and hands the focus back`, ({ expect }) =>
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

  it('says which car a step brought', ({ expect }) =>
    onPage('/', async (page) => {
      await page.locator('article h2 a').first().press('Enter')
      const said = page.locator('dialog > [aria-live]')
      const first = await said.textContent()
      await page.keyboard.press('ArrowRight')
      await expect.poll(() => said.textContent()).not.toBe(first)
    }))
})

describe.concurrent('a control that goes hands the focus on', () => {
  it('from one filter chip to the next, and then to the search', ({ expect }) =>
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

  it('one chip at a time, however long the key is held', ({ expect }) =>
    onPage(pages['a filtered list'], async (page) => {
      const chips = page.getByRole('button', { name: /, fjarlægja síu$/ })
      await chips.first().focus()
      await page.keyboard.down('Enter')
      await expect.poll(() => chips.count()).toBe(1)
      // A key already down sends a repeat
      await page.keyboard.down('Enter')
      await page.waitForTimeout(300)
      expect(await chips.count()).toBe(1)
    }))

  it('from one compared car to the next', ({ expect }) =>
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

  it('from the last compared car, when a filter has it off the list', ({
    expect,
  }) =>
    onPage('/', async (page) => {
      const picked = page.locator('article').first()
      const id = await picked.getAttribute('id')
      await picked.getByRole('button', { name: 'Bera saman' }).press('Space')
      const other = cars.find((car) => car.make !== cars[0]!.make)!
      await page.goto(`/${serializeFilters({ make: [other.make] })}`)
      expect(await page.locator(`[id="${id}"]`).count()).toBe(0)

      const remover = page.getByRole('button', { name: /úr samanburði$/ })
      await remover.press('Enter')
      await remover.waitFor({ state: 'detached' })
      expect(await focusedName(page)).toBe('Leita')
    }))
})

describe.concurrent("a car's photos", () => {
  const photos = photosOf(photographed)
  const strip = (page: Page) => page.getByRole('region', { name: 'Myndir' })
  const place = (page: Page) => page.getByText(/^Mynd \d af \d$/)

  it('are fetched one ahead, until someone moves', ({ expect }) =>
    onPage(pages['a car with several photos'], async (page) => {
      const images = strip(page).getByRole('img')
      await expect.poll(() => images.count()).toBe(2)
      await page.waitForTimeout(500)
      expect(await images.count()).toBe(2)

      await page.getByRole('button', { name: 'Næsta mynd' }).click()
      await expect.poll(() => images.count()).toBe(photos.length)
    }))

  it('step by button and by key, say where they are and keep the focus', ({
    expect,
  }) =>
    onPage(pages['a car with several photos'], async (page) => {
      const said = place(page)
      const next = page.getByRole('button', { name: 'Næsta mynd' })
      const inView = () =>
        strip(page)
          .getByRole('img')
          .evaluateAll((images) =>
            images
              .filter((image) => {
                const box = image.closest('section')!
                const { left } = image.getBoundingClientRect()
                return Math.abs(left - box.getBoundingClientRect().left) < 2
              })
              .map((image) => image.getAttribute('alt')),
          )

      await next.press('Enter')
      await expect.poll(inView).toEqual([photos[1]!.alt])
      expect(await said.textContent()).toBe(`Mynd 2 af ${photos.length}`)

      await page.keyboard.press('ArrowRight')
      await expect.poll(inView).toEqual([photos[2]!.alt])
      expect(await next.getAttribute('aria-disabled')).toBe('true')
      expect(await focusedName(page)).toBe('Næsta mynd')
    }))

  it('keep the arrow keys from stepping the sheet to another car', ({
    expect,
  }) =>
    onPage('/', async (page) => {
      const path = pages['a car with several photos']
      await page.locator(`article h2 a[href="${path}"]`).press('Enter')
      const dialog = page.locator('dialog[data-state=visible]')
      await dialog.waitFor()

      await strip(page).press('ArrowRight')
      await expect
        .poll(() => place(page).textContent())
        .toBe(`Mynd 2 af ${photos.length}`)

      const next = dialog.getByRole('button', { name: 'Næsta mynd' })
      for (const _ of photos) await next.press('ArrowRight')
      expect(await place(page).textContent()).toBe(
        `Mynd ${photos.length} af ${photos.length}`,
      )
      expect(new URL(page.url()).pathname).toBe(path)
      expect(await violations(page)).toEqual([])
    }))

  it('leave the arrow keys to the sheet after a click', ({ expect }) =>
    onPage('/', async (page) => {
      const path = pages['a car with several photos']
      await page.locator(`article h2 a[href="${path}"]`).press('Enter')
      await page.locator('dialog[data-state=visible]').waitFor()

      await strip(page).click()
      await page.keyboard.press('ArrowRight')
      await expect.poll(() => new URL(page.url()).pathname).not.toBe(path)
    }))

  it('keep up with a swipe made before the page hydrates', ({ expect }) =>
    onPage(pages['a car with several photos'], async (page) => {
      let hydrate = () => {}
      const held = new Promise<void>((resolve) => {
        hydrate = resolve
      })
      await page.route('**/*.js*', async (route) => {
        await held
        await route.fallback()
      })
      await page.reload({ waitUntil: 'commit' })
      // Again until it holds, as there is no scrolling before the styles are in
      await expect
        .poll(() =>
          strip(page).evaluate((element) => {
            element.scrollLeft = element.scrollWidth
            return element.scrollLeft
          }),
        )
        .toBeGreaterThan(0)
      hydrate()

      await expect
        .poll(() => place(page).textContent())
        .toBe(`Mynd ${photos.length} af ${photos.length}`)
      expect(await strip(page).getByRole('img').count()).toBe(photos.length)
    }))

  it('are reflected as shown after a step to another car and back', ({
    expect,
  }) =>
    onPage('/', async (page) => {
      const path = pages['a car with several photos']
      const paths = await page
        .locator('article h2 a')
        .evaluateAll((links) => links.map((link) => link.getAttribute('href')))
      const at = paths.indexOf(path)
      const to = paths[at + 1] ? 'Næsti bíll' : 'Fyrri bíll'
      const back = paths[at + 1] ? 'Fyrri bíll' : 'Næsti bíll'
      const otherPath = paths[at + 1] ?? paths[at - 1]
      const other = cars.find((car) => carPathOf(car) === otherPath)!
      // Never in, so the first car's photos stay under it
      await page.route(
        (url) =>
          url.pathname === '/_next/image' &&
          url.searchParams.get('url') === `/images/${other.heroImageName}.jpg`,
        () => {},
      )

      await page.locator(`article h2 a[href="${path}"]`).press('Enter')
      const dialog = page.locator('dialog[data-state=visible]')
      await dialog.waitFor()
      await dialog.getByRole('button', { name: 'Næsta mynd' }).click()
      const pathname = () => new URL(page.url()).pathname
      const heading = dialog.getByRole('heading').first()
      const name = await heading.textContent()
      await dialog.getByRole('button', { name: to }).click()
      await expect.poll(pathname).toBe(otherPath)
      await expect.poll(() => heading.textContent()).not.toBe(name)
      await dialog.getByRole('button', { name: back }).click()
      await expect.poll(() => heading.textContent()).toBe(name)

      expect(await place(page).textContent()).toBe(`Mynd 2 af ${photos.length}`)
      const reflected = () =>
        dialog
          .locator('[aria-hidden] img')
          .evaluateAll((images) =>
            images.map((image) =>
              new URL((image as HTMLImageElement).src).searchParams.get('url'),
            ),
          )
      const image = `/images/${photos[1]!.image}.jpg`
      await expect.poll(reflected).toEqual([image, image])
    }))
})

it('scrolls the focus clear of the compare tray and its pills', ({ expect }) =>
  onPage(
    '/',
    async (page) => {
      await page
        .getByRole('button', { name: 'Bera saman' })
        .first()
        .press('Space')
      const pills = page.getByRole('group', {
        name: 'Bílar til að bera saman við',
      })
      await pills.waitFor()
      const { y: top } = (await pills.boundingBox())!

      // On screen but behind the pills, just over the tray
      const link = page.locator('article h2 a').nth(4)
      await link.evaluate((element, behind) => {
        window.scrollBy(0, element.getBoundingClientRect().top - behind)
      }, top + 10)
      await page.waitForTimeout(300)
      await link.evaluate((element: HTMLElement) => element.focus())

      const { y, height } = (await link.boundingBox())!
      expect(y + height).toBeLessThanOrEqual(top)
    },
    phone,
  ))

it('reads an answer as words, and keeps a wide table to itself', ({ expect }) =>
  onPage(
    '/',
    async (page) => {
      const answer = [
        '## Tveir kostir',
        '**Skoðaðu** [Kia](https://example.com/a_(b)).',
        '| Bíll | Drægni | Verð | Hröðun | Rafhlaða | Sæti | Vefur |\n|--|--|--|--|--|--|--|\n| Kia EV4 | 612 km | 6.390.777 kr. | 7,7 s | 81,4 kWh | 5 | [Askja](https://example.com) |',
      ].join('\n\n')
      const chunks = [
        { type: 'start', messageId: 'answer' },
        { type: 'text-start', id: 'text' },
        { type: 'text-delta', id: 'text', delta: answer },
        { type: 'text-end', id: 'text' },
        { type: 'finish' },
      ]
      // In place of the model, over the block on every other /api call
      await page.route('**/api/chat', (route) =>
        route.fulfill({
          headers: {
            'content-type': 'text/event-stream',
            'x-vercel-ai-ui-message-stream': 'v1',
          },
          body: [...chunks.map((chunk) => JSON.stringify(chunk)), '[DONE]']
            .map((data) => `data: ${data}\n\n`)
            .join(''),
        }),
      )
      const input = page.getByPlaceholder('Spurðu Veldu Rafbíl')
      await input.fill('Hvaða bíll?')
      await input.press('Enter')
      await page.locator('dialog table').waitFor()

      const said = page.locator('dialog section > [aria-live]')
      await expect.poll(() => said.textContent()).toContain('Tveir kostir')
      expect(await said.textContent()).toMatch(
        /Skoðaðu Kia\.[^|*[\]-]*Kia EV4, 612 km, [^|*[\]-]*Askja, /,
      )
      expect(await violations(page)).toEqual([])

      const sideways = await page.evaluate(() => {
        const panel = document
          .querySelector('dialog table')!
          .closest('.overflow-y-auto')!
        return panel.scrollWidth - panel.clientWidth
      })
      expect(sideways).toBe(0)
    },
    phone,
  ))

it('keeps the sorting apart at twice the text size', ({ expect }) =>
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
