/**
 * An old version of a data file without its imports, so it loads alone from
 * any folder. They are of types only, but the older ones don't say so with
 * `import type`, and node's type stripping keeps those.
 */
export const withoutImports = (source: string): string =>
  source.replace(/^import\b[^'"]*(['"])[^'"]*\1;?/gm, '')

/** Whether a version failed to load for being broken, not for how it was loaded */
export const isBrokenSource = (error: unknown): boolean =>
  error instanceof Error &&
  'code' in error &&
  error.code === 'ERR_INVALID_TYPESCRIPT_SYNTAX'

// The history has four, up to 2024-04-11
const mostBroken = 10

/**
 * Throws once more versions are skipped than ever were broken: the loader is
 * then what fails, and the log would be written with most of it missing
 */
export const checkSkipped = (skipped: ReadonlyArray<string>): void => {
  if (skipped.length > mostBroken) {
    throw new Error(
      `${skipped.length} commits do not compile, where a few are known to; the log is left as it was`,
    )
  }
}
