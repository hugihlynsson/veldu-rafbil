// Lets node run the scripts on its own type stripping: it resolves the `@/`
// alias and the extensionless imports the app's bundler resolves, so the
// modules the scripts share with the site can keep writing theirs that way
import { registerHooks } from 'node:module'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const root = pathToFileURL(path.join(import.meta.dirname, '..') + '/').href

registerHooks({
  resolve(specifier, context, nextResolve) {
    const aliased = specifier.startsWith('@/')
      ? root + specifier.slice(2)
      : specifier
    try {
      return nextResolve(aliased, context)
    } catch (error) {
      if (path.extname(aliased) !== '') throw error
      const local = aliased.startsWith('.') || aliased.startsWith('file:')
      // Next's entry points, like next/cache, are files without an exports map
      if (!local) {
        try {
          return nextResolve(`${aliased}.js`, context)
        } catch {
          throw error
        }
      }
      return nextResolve(`${aliased}.ts`, context)
    }
  },
})
