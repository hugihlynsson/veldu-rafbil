import type { TextStreamPart, ToolSet } from 'ai'

// The model is asked to end each answer with a [car:<ref>] marker for each car
// it recommends, a [q:<question>] marker for each follow-up and, for a group
// of cars a filter describes, a [list:<query>] marker. A question is 8-12
// words, a ref under 60 characters and a query a few keys: an opening with no
// `]` further than this after it is the model writing one in prose, and
// swallowing it would eat the answer.
// The longest list query an answer offers, which the route holds to as a
// stored answer over the metadata's bound would have the next request
// refused. Room for every make at once.
export const MAX_LIST_QUERY = 600

// A kind can open more than one way: the model writes `[list:`, by the
// pattern of the others, as readily as the `[listi:` it was once taught, and
// one it is not caught by shows in the answer
const kinds: Record<
  'followUps' | 'cars' | 'lists',
  { opens: string[]; longest: number }
> = {
  followUps: { opens: ['[q:'], longest: 300 },
  cars: { opens: ['[car:'], longest: 100 },
  lists: { opens: ['[list:', '[listi:'], longest: MAX_LIST_QUERY },
}
const close = ']'

type Kind = keyof typeof kinds
const kindNames = Object.keys(kinds) as Kind[]
const allOpens = kindNames.flatMap((kind) => kinds[kind].opens)
const longestOpen = Math.max(...allOpens.map((open) => open.length))

/**
 * What the markers held, in the order written. Car refs and list queries are
 * not checked.
 */
export type AnswerMarkers = Record<Kind, string[]>

// A follow-up written wrong on a line of its own, as GPT-6.2 Sol now and then
// ends an answer with `[q]`, `[q{PLACEHOLDER}]` or `[qHvaða…]`. Taken out and
// not kept, as what it holds is not known to be a question. Only at the start
// of a line, so a `[q]` in the prose stays, and never `[q:`, which is a
// follow-up written right. It ends at its line's end when no `]` comes first,
// so it never reaches into the marker on the next line.
const strayFollowUp = /(?<=\n[ \t]*)\[q(?=[^:])/g

const nextOpening = (text: string, from: number) => {
  let next: { kind: Kind | 'stray'; open: string; start: number } | undefined
  for (const kind of kindNames) {
    for (const open of kinds[kind].opens) {
      const start = text.indexOf(open, from)
      if (start !== -1 && (!next || start < next.start)) {
        next = { kind, open, start }
      }
    }
  }
  strayFollowUp.lastIndex = from
  const stray = strayFollowUp.exec(text)
  if (stray && (!next || stray.index < next.start)) {
    next = { kind: 'stray', open: '[q', start: stray.index }
  }
  return next
}

const closingOf = (
  text: string,
  { kind, start }: { kind: Kind | 'stray'; start: number },
): { at: number; length: number } | undefined => {
  const bracket = text.indexOf(close, start)
  if (kind !== 'stray') {
    return bracket === -1 ? undefined : { at: bracket, length: close.length }
  }
  const line = text.indexOf('\n', start)
  if (bracket !== -1 && (line === -1 || bracket < line)) {
    return { at: bracket, length: close.length }
  }
  return line === -1 ? undefined : { at: line, length: 0 }
}

// A chunk can end partway into a marker's opening, and those characters
// cannot be shown until the next chunk says whether they were one
const heldOpening = (text: string): number => {
  for (
    let length = Math.min(longestOpen - 1, text.length);
    length > 0;
    length--
  ) {
    const tail = text.slice(-length)
    if (allOpens.some((open) => open.startsWith(tail))) {
      return length
    }
  }
  return 0
}

/**
 * Takes an answer as it streams and splits the markers out of it. `push`
 * returns what is safe to show so far; `end` returns the rest. Trailing
 * whitespace is held back as well, since the markers sit on lines of their own
 * and would otherwise leave blank lines at the bottom of every answer.
 */
export const createMarkerSplitter = () => {
  const found: AnswerMarkers = { followUps: [], cars: [], lists: [] }
  let pending = ''
  let heldStray = false

  // Only completed markers are cut here. What is held back — an unfinished
  // marker, a possible start of one, and the whitespace before either — is
  // decided once, after the loop.
  const drain = (): string => {
    let from = 0
    let unfinished: number | undefined
    heldStray = false

    for (;;) {
      const next = nextOpening(pending, from)
      if (!next) break
      const { open } = next
      const { longest } = kinds[next.kind === 'stray' ? 'followUps' : next.kind]

      const closing = closingOf(pending, next)
      if ((closing?.at ?? pending.length) - next.start > longest) {
        from = next.start + open.length
        continue
      }
      if (!closing) {
        unfinished = next.start
        heldStray = next.kind === 'stray'
        break
      }

      const value = pending.slice(next.start + open.length, closing.at).trim()
      if (value && next.kind !== 'stray') found[next.kind].push(value)
      pending =
        pending.slice(0, next.start) +
        pending.slice(closing.at + closing.length)
      from = next.start
    }

    const held = unfinished ?? pending.length - heldOpening(pending)
    const shown = pending.slice(0, held).trimEnd().length
    const visible = pending.slice(0, shown)
    pending = pending.slice(shown)
    return visible
  }

  return {
    push: (text: string): string => {
      pending += text
      return drain()
    },
    // Whatever is left is trailing whitespace, a stray `[` or `[q`, or a
    // marker cut off before its `]`. Only the stray opening is the answer's.
    end: (): string => {
      const visible = drain()
      const rest = pending.trimStart()
      const cutOff = heldStray || allOpens.some((open) => rest.startsWith(open))
      const tail = cutOff ? '' : pending.trimEnd()
      pending = ''
      return visible + tail
    },
    found: (): AnswerMarkers => ({
      followUps: [...found.followUps],
      cars: [...found.cars],
      lists: [...found.lists],
    }),
  }
}

/** The same split over a finished text */
export const splitMarkers = (
  text: string,
): AnswerMarkers & { text: string } => {
  const splitter = createMarkerSplitter()
  const visible = splitter.push(text) + splitter.end()
  return { text: visible, ...splitter.found() }
}

/**
 * For streamText's `experimental_transform`: takes the markers out of the text
 * before it reaches the client, and adds what they held to `found`. Each text
 * part has its own splitter, since a step can stream more than one.
 */
export const markerTransform =
  (found: AnswerMarkers) =>
  <TOOLS extends ToolSet>() => {
    const splitters = new Map<string, ReturnType<typeof createMarkerSplitter>>()

    return new TransformStream<TextStreamPart<TOOLS>, TextStreamPart<TOOLS>>({
      transform(part, controller) {
        if (part.type === 'text-start') {
          splitters.set(part.id, createMarkerSplitter())
          return controller.enqueue(part)
        }

        if (part.type !== 'text-delta' && part.type !== 'text-end') {
          return controller.enqueue(part)
        }
        const splitter = splitters.get(part.id)
        if (!splitter) return controller.enqueue(part)

        if (part.type === 'text-delta') {
          const text = splitter.push(part.text)
          if (text) controller.enqueue({ ...part, text })
          return
        }

        const text = splitter.end()
        if (text) controller.enqueue({ type: 'text-delta', id: part.id, text })
        const markers = splitter.found()
        found.followUps.push(...markers.followUps)
        found.cars.push(...markers.cars)
        found.lists.push(...markers.lists)
        splitters.delete(part.id)
        controller.enqueue(part)
      },
    })
  }
