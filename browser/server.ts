import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { createServer } from 'node:net'
import { createRequire } from 'node:module'
import type { TestProject } from 'vitest/node'

declare module 'vitest' {
  interface ProvidedContext {
    baseUrl: string
  }
}

const freePort = () =>
  new Promise<number>((resolve, reject) => {
    const probe = createServer()
    probe.once('error', reject)
    probe.listen(0, () => {
      const address = probe.address()
      probe.close(() =>
        typeof address === 'object' && address
          ? resolve(address.port)
          : reject(new Error('No free port')),
      )
    })
  })

/** Serves the last build while the browser tests run */
export default async function setup(project: TestProject) {
  if (!existsSync('.next/BUILD_ID')) {
    throw new Error('No build to test: run `npm run build` first')
  }

  const port = await freePort()
  const next = createRequire(import.meta.url).resolve('next/dist/bin/next')
  const server = spawn(process.execPath, [next, 'start', '-p', `${port}`], {
    stdio: 'ignore',
  })
  const baseUrl = `http://localhost:${port}`

  const deadline = Date.now() + 30_000
  while (!(await fetch(baseUrl).catch(() => undefined))?.ok) {
    if (server.exitCode !== null || Date.now() > deadline) {
      server.kill()
      throw new Error('The site did not start')
    }
    await new Promise((resolve) => setTimeout(resolve, 200))
  }

  project.provide('baseUrl', baseUrl)
  return () => {
    server.kill()
  }
}
