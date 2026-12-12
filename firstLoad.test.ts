import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const root = __dirname

// Static imports only: a dynamic import() is a chunk of its own, loaded later,
// and a type-only import is erased before it reaches the bundle
const staticImport =
  /^\s*(?:import|export)\s+(?!type\b)(?:[^'"]*?\sfrom\s+)?['"]([^'"]+)['"]/gm

const resolveLocal = (specifier: string, from: string): string | undefined => {
  const base = specifier.startsWith('@/')
    ? path.join(root, specifier.slice(2))
    : path.resolve(path.dirname(from), specifier)

  return [base, `${base}.ts`, `${base}.tsx`, path.join(base, 'index.ts')].find(
    (candidate) => existsSync(candidate) && candidate.match(/\.tsx?$/),
  )
}

/** Every package and file of ours the file pulls into the chunk it is part of */
const importGraph = (entry: string) => {
  const packages = new Set<string>()
  const seen = new Set<string>()
  const queue = [entry]

  while (queue.length > 0) {
    const file = queue.pop()!
    if (seen.has(file)) continue
    seen.add(file)

    for (const [, specifier = ''] of readFileSync(file, 'utf8').matchAll(
      staticImport,
    )) {
      if (specifier.startsWith('.') || specifier.startsWith('@/')) {
        const resolved = resolveLocal(specifier, file)
        if (resolved) queue.push(resolved)
      } else {
        packages.add(specifier)
      }
    }
  }

  return { packages, files: seen }
}

const packagesImportedBy = (entry: string): Set<string> =>
  importGraph(entry).packages

const heavyPackages = [
  'zod',
  'ai',
  '@ai-sdk/react',
  'react-markdown',
  'remark-gfm',
]

const importsOf = (packages: Set<string>, name: string): string[] =>
  [...packages].filter(
    (imported) => imported === name || imported.startsWith(`${name}/`),
  )

const carList = path.join(root, 'components/list/CarList.tsx')

// The list is what every visitor downloads before the page responds; the chat
// and its modal are loaded behind next/dynamic, and everything they need can
// wait with them
describe("the list's first load", () => {
  const packages = packagesImportedBy(carList)

  it('reads its imports', () => {
    expect(packages).toContain('nuqs')
  })

  it.each(heavyPackages)('leaves out %s', (name) => {
    expect(importsOf(packages, name)).toEqual([])
  })
})

const chatSlot = path.join(root, 'components/chat/ChatSlot.tsx')

// The root layout holds the bar for every page, so whatever it imports is in
// every page's first load
describe("the chat bar's slot", () => {
  const packages = packagesImportedBy(chatSlot)

  it('is in the root layout', () => {
    expect(importGraph(path.join(root, 'app/layout.tsx')).files).toContain(
      chatSlot,
    )
  })

  it.each(heavyPackages)('leaves out %s', (name) => {
    expect(importsOf(packages, name)).toEqual([])
  })
})

// The bar arrives just after the page on every visit, though most visitors
// never chat; what answers them is loaded once they start to
describe('the chat bar', () => {
  const bar = readFileSync(chatSlot, 'utf8').match(
    /dynamic\(\s*\(\)\s*=>\s*import\(\s*['"]([^'"]+)['"]/,
  )?.[1]
  const entry = bar && resolveLocal(bar, chatSlot)
  const packages = entry ? packagesImportedBy(entry) : new Set<string>()

  it('is what the slot loads behind next/dynamic', () => {
    expect(entry).toMatch(/components\/chat\/ChatContainer\.tsx$/)
    expect(packages).toContain('next/dynamic')
  })

  it.each(heavyPackages)('leaves out %s', (name) => {
    expect(importsOf(packages, name)).toEqual([])
  })
})

// Every car's review is several times the size of the car list, and grows
// with it: the sheet fetches the one it shows, and the list never has them
describe('the reviews', () => {
  const reviews = path.join(root, 'modules/data/carReviews.ts')
  const sheet = path.join(root, 'components/detail/CarSheet.tsx')

  it.each([
    ['the list', carList],
    ['the sheet over it', sheet],
  ])('stay out of %s', (_name, entry) => {
    const { files } = importGraph(entry)
    expect(files).toContain(entry)
    expect(files).not.toContain(reviews)
  })
})

// The sheet is loaded as a pointer reaches the cars, and what only it does
// waits with it, though the list shares carSheet.ts with it
describe("the sheet's own utils", () => {
  const { files } = importGraph(carList)

  it.each([
    'utils/useSheetFocus.ts',
    'utils/useSheetNavigation.ts',
    'utils/useSheetPanel.ts',
    'utils/stretchOverscroll.ts',
  ])('stay out of the list: %s', (util) => {
    expect(
      importGraph(path.join(root, 'components/detail/CarSheet.tsx')).files,
    ).toContain(path.join(root, util))
    expect(files).not.toContain(path.join(root, util))
  })
})

// Every car's similar cars, kept by hand: the tray suggests from them once a
// car is in it, which few visits get to
describe('the similar cars', () => {
  const similarCars = path.join(root, 'modules/data/similarCars.ts')
  const suggestions = path.join(
    root,
    'components/detail/CompareSuggestions.tsx',
  )

  it('stay out of the list', () => {
    const { files } = importGraph(carList)
    expect(files).toContain(
      path.join(root, 'components/detail/CompareTray.tsx'),
    )
    expect(files).not.toContain(similarCars)
  })

  it('are what the tray loads behind next/dynamic', () => {
    expect(importGraph(suggestions).files).toContain(similarCars)
  })
})

// Every car, and what each works out at load: the list needs them, but a
// comparison, often a shared link and a visitor's first page, has its few
// from the server
describe('the car list', () => {
  const cars = path.join(root, 'modules/data/cars.ts')
  const page = path.join(root, 'app/samanburdur/[...bilar]/page.tsx')
  const clientFiles = [...importGraph(page).files].filter((file) =>
    /^\s*['"]use client['"]/.test(readFileSync(file, 'utf8')),
  )

  it("is what the comparison's server render reads", () => {
    expect(importGraph(page).files).toContain(cars)
  })

  it("stays out of the comparison's client components", () => {
    expect(clientFiles).toContain(
      path.join(root, 'components/detail/CompareMoreLink.tsx'),
    )
    const pulling = clientFiles.filter((file) =>
      importGraph(file).files.has(cars),
    )
    expect(pulling).toEqual([])
  })
})
