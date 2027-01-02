import { createRequire } from 'node:module'
import type Axe from 'axe-core'
import type { Page } from 'playwright-core'
// `expect` comes from each test, as those run at once cannot share one
import { describe, it } from 'vitest'

import cars from '@/modules/data/cars'
import { carPathOf, comparisonPathOf } from '@/modules/detail/paths'
import { serializeFilters } from '@/modules/list/query'
import { photosOf } from '@/modules/detail/photos'
import { frontDays } from '@/modules/news/feed'
import { NEWS_PATH, newsDayPath } from '@/modules/news/paths'
import { onPage, phone } from './onPage'

// What a linter cannot see: the page as a browser builds it, and where the
// focus goes. Pages and cars are taken from the data, so an edit to it does
// not break a test.

const axePath = createRequire(import.meta.url).resolve('axe-core/axe.min.js')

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
  const place = (page: Page) => page.getByText(/^Mynd \d af \d: /)
  const placeOf = (nth: number) =>
    `Mynd ${nth} af ${photos.length}: ${photos[nth - 1]!.alt}`

  // The car beside one in the list, and the sheet's buttons there and back
  const neighbourOf = async (page: Page, path: string) => {
    const paths = await page
      .locator('article h2 a')
      .evaluateAll((links) => links.map((link) => link.getAttribute('href')))
    const at = paths.indexOf(path)
    const steps = ['Næsti bíll', 'Fyrri bíll'] as const
    const [to, back] = paths[at + 1] ? steps : steps.toReversed()
    const otherPath = paths[at + 1] ?? paths[at - 1]
    const other = cars.find((car) => carPathOf(car) === otherPath)!
    return { to, back, other, otherPath }
  }

  it('are fetched one ahead', ({ expect }) =>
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
      expect(await said.textContent()).toBe(placeOf(2))

      await page.keyboard.press('ArrowRight')
      await expect.poll(inView).toEqual([photos[2]!.alt])
      expect(await next.getAttribute('aria-disabled')).toBe('true')
      expect(await focusedName(page)).toBe('Næsta mynd')
    }))

  it('slide on to the third when pressed twice in a row', ({ expect }) =>
    onPage(
      pages['a car with several photos'],
      async (page) => {
        const next = page.getByRole('button', { name: 'Næsta mynd' })
        await next.press('Enter')
        await next.press('Enter')
        expect(await place(page).textContent()).toBe(placeOf(3))

        const offset = () =>
          strip(page).evaluate(
            (element) =>
              element.lastElementChild!.firstElementChild!.getBoundingClientRect()
                .left - element.getBoundingClientRect().left,
          )
        await expect.poll(async () => Math.abs(await offset())).toBeLessThan(2)
        expect(await place(page).textContent()).toBe(placeOf(3))
      },
      {
        viewport: { width: 1280, height: 900 },
        reducedMotion: 'no-preference',
      },
    ))

  it('keep the arrow keys from stepping the sheet to another car', ({
    expect,
  }) =>
    onPage('/', async (page) => {
      const path = pages['a car with several photos']
      await page.locator(`article h2 a[href="${path}"]`).press('Enter')
      const dialog = page.locator('dialog[data-state=visible]')
      await dialog.waitFor()

      await strip(page).press('ArrowRight')
      await expect.poll(() => place(page).textContent()).toBe(placeOf(2))

      const next = dialog.getByRole('button', { name: 'Næsta mynd' })
      for (const _ of photos) await next.press('ArrowRight')
      expect(await place(page).textContent()).toBe(placeOf(photos.length))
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
        .toBe(placeOf(photos.length))
      expect(await strip(page).getByRole('img').count()).toBe(photos.length)
    }))

  it('are reflected as shown after a step to another car and back', ({
    expect,
  }) =>
    onPage('/', async (page) => {
      const path = pages['a car with several photos']
      const { to, back, other, otherPath } = await neighbourOf(page, path)
      // Never in, so the first car's photos stay under it
      await page.route(
        (url) =>
          url.pathname.startsWith('/photos/') &&
          url.pathname.endsWith(`/${other.heroImageName}.webp`),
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

      expect(await place(page).textContent()).toBe(placeOf(2))
      const reflected = () =>
        dialog
          .locator('[aria-hidden] img')
          .evaluateAll((images) =>
            images.map((image) =>
              new URL((image as HTMLImageElement).src).pathname
                .split('/')
                .at(-1),
            ),
          )
      const image = `${photos[1]!.image}.webp`
      await expect.poll(reflected).toEqual([image, image])
    }))

  it('say which is shown without colours of their own', ({ expect }) =>
    onPage(
      pages['a car with several photos'],
      async (page) => {
        const dots = page
          .getByRole('button', { name: 'Næsta mynd' })
          .locator('xpath=preceding-sibling::div/div')
        const looks = await dots.evaluateAll((elements) =>
          elements.map((element) => {
            const { backgroundColor, borderTopWidth } =
              getComputedStyle(element)
            return `${backgroundColor} ${borderTopWidth}`
          }),
        )
        const hollow = 'rgb(255, 255, 255) 1px'
        expect(looks).toEqual([
          'rgb(0, 0, 0) 0px',
          ...photos.slice(1).map(() => hollow),
        ])
      },
      {
        viewport: { width: 1280, height: 900 },
        colorScheme: 'light',
        forcedColors: 'active',
      },
    ))

  it("leave none of the last car's up when the next one's fail", ({ expect }) =>
    onPage('/', async (page) => {
      const path = pages['a car with several photos']
      const { to, other, otherPath } = await neighbourOf(page, path)
      await page.route(
        (url) =>
          url.pathname.startsWith('/photos/') &&
          url.pathname.endsWith(`/${other.heroImageName}.webp`),
        (route) => route.fulfill({ status: 404 }),
      )

      await page.locator(`article h2 a[href="${path}"]`).press('Enter')
      const dialog = page.locator('dialog[data-state=visible]')
      await dialog.waitFor()
      const last = dialog.locator(`img[src$="/${photos[0]!.image}.webp"]`)
      await expect.poll(() => last.count()).toBeGreaterThan(0)
      await dialog.getByRole('button', { name: to }).click()
      await expect.poll(() => new URL(page.url()).pathname).toBe(otherPath)
      await expect.poll(() => last.count()).toBe(0)

      const photo = dialog.locator(
        `:not([aria-hidden]) > img[src$="/${other.heroImageName}.webp"]`,
      )
      const { width, height } = (await photo.first().boundingBox())!
      expect(width / height).toBeCloseTo(1.5, 1)
    }))

  it("keep the last car's up while the first loads, though another fails", ({
    expect,
  }) =>
    onPage('/', async (page) => {
      const path = pages['a car with several photos']
      const { back, otherPath } = await neighbourOf(page, path)
      const [first, ...rest] = photos.map(({ image }) => `/${image}.webp`)
      // Before the sheet opens, as it fetches the first photo of the cars beside
      await page.route(
        (url) => url.pathname.endsWith(first!),
        () => {},
      )
      const failed = new Set<string>()
      await page.route(
        (url) => rest.some((name) => url.pathname.endsWith(name)),
        (route) => {
          failed.add(route.request().url().split('/').at(-1)!)
          return route.fulfill({ status: 404 })
        },
      )

      await page.locator(`article h2 a[href="${otherPath}"]`).press('Enter')
      const dialog = page.locator('dialog[data-state=visible]')
      await dialog.waitFor()
      await dialog.getByRole('button', { name: back }).click()
      const layers = dialog.locator('[data-overscroll-stretch] > div')
      await expect.poll(() => layers.count()).toBe(2)
      await layers.last().getByRole('button', { name: 'Næsta mynd' }).click()
      await expect.poll(() => failed.size).toBe(rest.length)
      // Long enough for the fade that would take the last car's away
      await page.waitForTimeout(500)
      expect(await layers.count()).toBe(2)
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
