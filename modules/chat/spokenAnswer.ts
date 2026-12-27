/**
 * An answer's markdown as a screen reader should say it: the words without the
 * marks, a link by its text alone, and a table's row as a line of its cells.
 */
export const spokenAnswer = (markdown: string): string =>
  markdown
    .split('\n')
    // The line under a table's header, and a rule
    .filter((line) => !/^\s*\|?[\s:|-]*-{3}[\s:|-]*$/.test(line))
    .map((line) =>
      line
        .replace(/^\s*(#{1,6}|>|[-*+])\s+/, '')
        .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
        .replace(/\*\*|__|`/g, '')
        .replace(/(^|[\s(])[*_](\S(?:.*?\S)?)[*_](?=[\s.,:;!?)]|$)/g, '$1$2')
        .replace(/^\s*\|\s*|\s*\|\s*$/g, '')
        .replace(/\s*\|\s*/g, ', '),
    )
    .join('\n')
    .trim()
