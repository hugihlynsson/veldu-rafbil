import { defineConfig } from 'vitest/config'

// Apart from the rest, as these need a build and Chrome: `npm run test:browser`
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    include: ['browser/**/*.test.ts'],
    globalSetup: './browser/server.ts',
    testTimeout: 60_000,
    // Chrome can take a while to start on a fresh runner. Longer than its own
    // limit in the test, so a launch that hangs says why
    hookTimeout: 90_000,
    expect: { poll: { timeout: 10_000 } },
    // Each test loads a page of its own; more at once starve each other
    maxConcurrency: 4,
  },
})
