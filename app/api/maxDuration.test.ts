import { globSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { expect, it } from 'vitest'

// Vercel puts routes in one function only where their limits are the same. The
// verdict alone had one of its own, and in Dec 2026 near half the new ones lost
// a second before the route began, as from a cold start. Sharing one with
// /api/umferd, which most page views call, is meant to keep it warm. Written
// out in each route, as Next reads it without running the file.
it('gives every API route that runs the same maxDuration', () => {
  const durations = globSync('**/route.ts', { cwd: import.meta.dirname })
    .map((file) => ({
      file,
      source: readFileSync(path.join(import.meta.dirname, file), 'utf8'),
    }))
    .filter(({ source }) => !source.includes("dynamic = 'force-static'"))
    .map(({ file, source }) => [
      file,
      source.match(/^export const maxDuration = (\d+)$/m)?.[1],
    ])

  expect(durations.length).toBeGreaterThan(1)
  expect(durations).toEqual(durations.map(([file]) => [file, '120']))
})
