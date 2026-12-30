import { describe, expect, it } from 'vitest'

import { checkSkipped, isBrokenSource, withoutImports } from './carDataHistory'

describe('withoutImports', () => {
  const data = `const newCars: Array<NewCar> = [\n  { make: 'Kia' },\n]\n\nexport default newCars\n`

  it.each([
    `import { NewCar } from '../types'`,
    `import { NewCar, ExpectedCar } from '../types'`,
    `import { NewCar } from '@/types'`,
    `import type { NewCar } from './newCarSchema'`,
    `import {\n  NewCar,\n  ExpectedCar,\n} from "../types";`,
  ])('drops %j and nothing else', (line) => {
    expect(withoutImports(`${line}\n\n${data}`)).toBe(`\n\n${data}`)
  })

  it('leaves a file without imports as it is', () => {
    expect(withoutImports(data)).toBe(data)
  })
})

describe('isBrokenSource', () => {
  const failure = (code: string) => Object.assign(new Error(code), { code })

  it('is true of a file that does not parse', () => {
    expect(isBrokenSource(failure('ERR_INVALID_TYPESCRIPT_SYNTAX'))).toBe(true)
  })

  it('is false of a missing import, or anything else', () => {
    expect(isBrokenSource(failure('ERR_MODULE_NOT_FOUND'))).toBe(false)
    expect(isBrokenSource(new ReferenceError('x is not defined'))).toBe(false)
  })
})

describe('checkSkipped', () => {
  const commits = (count: number) =>
    Array.from({ length: count }, (_, index) => `commit-${index}`)

  it('allows the few commits that really are broken', () => {
    expect(() => checkSkipped(commits(4))).not.toThrow()
  })

  it('throws when far more are skipped', () => {
    expect(() => checkSkipped(commits(647))).toThrow('647 commits')
  })
})
