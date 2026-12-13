// RegExp.escape does this, but Safari before 18.2 lacks it and the chat and
// the filter suggestions both run in the browser
/** Text to match literally inside a pattern, `u` flag or not */
export const escapeRegExp = (text: string) =>
  text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
