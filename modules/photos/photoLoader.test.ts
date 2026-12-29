import { afterEach, describe, expect, it, vi } from 'vitest'

import nextConfig from '@/next.config'
import photoLoader from './photoLoader'
import { photoWidths } from './photoWidths'

const src = '/images/kia-ev3.jpg'

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('photoLoader', () => {
  it('asks for the file rendered at the width', () => {
    expect(photoLoader({ src, width: 1180 })).toBe('/photos/1180/kia-ev3.webp')
  })

  it('asks for the photo itself in development, where none is rendered', () => {
    vi.stubEnv('NODE_ENV', 'development')
    expect(photoLoader({ src, width: 1180 })).toBe(`${src}?w=1180`)
  })

  it.each(['/icon.png', '/images/kia-ev3.png', 'https://kia.com/ev3.jpg'])(
    'refuses %s, which is not rendered',
    (other) => {
      expect(() => photoLoader({ src: other, width: 540 })).toThrow(other)
    },
  )
})

// A width only the config knows is a 404 in place of a photo
describe('the widths next/image asks for', () => {
  const { deviceSizes = [], imageSizes = [] } = nextConfig.images!

  it('are the ones rendered', () => {
    expect([...imageSizes, ...deviceSizes].sort((a, b) => a - b)).toEqual(
      [...photoWidths].sort((a, b) => a - b),
    )
  })

  it('go through the loader', () => {
    expect(nextConfig.images).toMatchObject({
      loader: 'custom',
      loaderFile: './modules/photos/photoLoader.ts',
    })
  })
})
