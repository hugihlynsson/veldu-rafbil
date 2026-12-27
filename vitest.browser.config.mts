import { defineConfig } from 'vitest/config'

// Apart from the rest, as these need a build and Chrome: `npm run test:browser`
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    include: ['browser/**/*.test.ts'],
    globalSetup: './browser/server.ts',
    testTimeout: 30_000,
    // Each test loads a page of its own; more at once starve each other
    maxConcurrency: 4,
  },
})
