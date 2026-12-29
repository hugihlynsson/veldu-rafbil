import { photoPath } from './photoPath'

/**
 * Points next/image at the files scripts/render-photos.ts made before the
 * build, as Vercel's own optimizer is metered by the photo and by every 8 KB
 * read, and answers 402 for a new photo once the month's allowance is spent.
 */
const photoLoader = ({ src, width }: { src: string; width: number }) => {
  // Nothing is rendered for `next dev`. Next warns about a loader whose URL
  // leaves the width out.
  if (process.env.NODE_ENV === 'development') return `${src}?w=${width}`

  const name = /^\/images\/([a-z0-9-]+)\.jpg$/.exec(src)?.[1]
  if (!name) throw new Error(`No photo is rendered for ${src}`)
  return photoPath(name, width)
}

export default photoLoader
