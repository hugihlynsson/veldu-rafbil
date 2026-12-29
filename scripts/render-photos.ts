/**
 * Renders every photo in public/images at the widths next/image asks for, into
 * public/photos, where modules/photos/photoLoader.ts points it. `npm run build`
 * runs it first; by hand it is
 *
 *   node --import ./scripts/resolve.ts scripts/render-photos.ts
 *
 * Each one is kept in .next/cache, which Vercel carries from build to build, so
 * only a new or changed photo is rendered.
 */
import { createHash } from 'node:crypto'
import {
  copyFile,
  mkdir,
  readdir,
  readFile,
  rename,
  rm,
} from 'node:fs/promises'
import { availableParallelism } from 'node:os'
import path from 'node:path'
import sharp from 'sharp'

import { photoPath } from '@/modules/photos/photoPath'
import { photoWidths } from '@/modules/photos/photoWidths'

const root = path.join(import.meta.dirname, '..')
const source = path.join(root, 'public/images')
const output = path.join(root, 'public/photos')
const cache = path.join(root, '.next/cache/photos')

// What next/image compresses to unless told otherwise
const quality = 75

const started = performance.now()
const files = (await readdir(source)).filter((file) => file.endsWith('.jpg'))

await rm(output, { recursive: true, force: true })
await mkdir(cache, { recursive: true })
for (const width of photoWidths) {
  await mkdir(path.dirname(path.join(root, 'public', photoPath('_', width))), {
    recursive: true,
  })
}

const cached = new Set(await readdir(cache))
const used = new Set<string>()
let rendered = 0

const renderPhoto = async (file: string) => {
  const photo = await readFile(path.join(source, file))
  // Everything that changes what comes out, so no stale one is ever reused
  const key = createHash('sha256')
    .update(photo)
    .update(`webp ${quality} ${sharp.versions.sharp}`)
    .digest('hex')
    .slice(0, 16)

  for (const width of photoWidths) {
    const entry = `${key}-${width}.webp`
    used.add(entry)
    if (!cached.has(entry)) {
      // Renamed into place, so a build stopped halfway leaves no broken photo,
      // from a name of its own, as two files can hold the same photo
      const partial = path.join(cache, `${entry}.${file}.partial`)
      await sharp(photo)
        // The WebP loses the tag that turns a camera's photo upright
        .autoOrient()
        .resize({ width, withoutEnlargement: true })
        .webp({ quality })
        .toFile(partial)
      await rename(partial, path.join(cache, entry))
      rendered += 1
    }
    await copyFile(
      path.join(cache, entry),
      path.join(root, 'public', photoPath(path.basename(file, '.jpg'), width)),
    )
  }
}

// One photo per core, each on a thread of its own
sharp.concurrency(1)
const queue = files.values()
await Promise.all(
  Array.from({ length: availableParallelism() }, async () => {
    for (const file of queue) await renderPhoto(file)
  }),
)

// The cache outlives the photos, so what this build had no use for goes
const stale = [...cached].filter((entry) => !used.has(entry))
await Promise.all(stale.map((entry) => rm(path.join(cache, entry))))

const seconds = ((performance.now() - started) / 1000).toFixed(1)
console.log(
  `Photos: ${files.length} at ${photoWidths.length} widths, ${rendered} rendered and ${used.size - rendered} from the cache in ${seconds}s`,
)
