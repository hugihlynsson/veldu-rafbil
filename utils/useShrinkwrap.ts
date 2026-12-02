import type * as Pretext from '@chenglou/pretext'
import { useLayoutEffect, useRef } from 'react'

// Its line-breaking tables are tens of kilobytes, and the pills that use this
// come with the chat bar every visitor loads, so they are fetched with the
// first thing to fit, or ahead of it by whoever expects one
let pretext: typeof Pretext | undefined
export const loadShrinkwrap = () =>
  import('@chenglou/pretext').then((module) => (pretext = module))

// Holds a bubble of pre-line text to the narrowest width that wraps it into
// no more lines than its max-width does, so the lines come out even rather
// than one long one over a short last one. CSS can neither balance a box's
// lines nor size it to the lines it ends up with. The element needs
// `white-space: pre-line` and `overflow-wrap: break-word`, as that is how the
// text is measured. Without text it leaves the element to size itself.
const useShrinkwrap = <T extends HTMLElement>(text: string | undefined) => {
  const ref = useRef<T>(null)

  useLayoutEffect(() => {
    const element = ref.current
    const parent = element?.parentElement
    if (!element || !parent || text === undefined) return

    let observer: ResizeObserver | undefined
    let cancelled = false

    const fit = ({ measureLineStats, prepare }: typeof Pretext) => {
      const style = getComputedStyle(element)
      const parentStyle = getComputedStyle(parent)
      const font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
      // A paragraph at a time, as pre-line is normal white space between its
      // newlines, and pre-wrap would keep the runs of spaces it collapses
      const paragraphs = text
        .split('\n')
        .map((paragraph) => prepare(paragraph, font))
      const padding =
        parseFloat(style.paddingLeft) +
        parseFloat(style.paddingRight) +
        parseFloat(style.borderLeftWidth) +
        parseFloat(style.borderRightWidth)

      const resize = () => {
        const parentWidth =
          parent.clientWidth -
          parseFloat(parentStyle.paddingLeft) -
          parseFloat(parentStyle.paddingRight)
        // Nothing to fit to until the dialog it sits in is shown
        if (parentWidth <= 0) return
        // A max-width in pixels stands on its own: the parent can be sized to
        // the element, as a centred stack is to its widest pill, and would
        // hold it to the width it has, give or take a rounded pixel
        const maxWidth = style.maxWidth.endsWith('%')
          ? (parentWidth * parseFloat(style.maxWidth)) / 100
          : parseFloat(style.maxWidth) || parentWidth
        const stats = (width: number) =>
          paragraphs.map((paragraph) => measureLineStats(paragraph, width))
        const lineCount = (width: number) =>
          stats(width).reduce((sum, { lineCount }) => sum + lineCount, 0)

        // Each paragraph's count only falls as the width grows, so the total
        // does too, and the narrowest width that keeps it can be searched for
        const lines = lineCount(maxWidth - padding)
        let low = 1
        let high = Math.max(1, Math.ceil(maxWidth - padding))
        while (low < high) {
          const mid = Math.floor((low + high) / 2)
          if (lineCount(mid) <= lines) high = mid
          else low = mid + 1
        }
        const widest = Math.max(
          ...stats(low).map(({ maxLineWidth }) => maxLineWidth),
        )
        // Rounded up, as a fraction short would wrap the widest line again
        element.style.width = `${Math.min(maxWidth, Math.ceil(widest) + padding)}px`
      }

      resize()
      observer = new ResizeObserver(resize)
      observer.observe(parent)
    }

    // Measured against the fallback face, every line would come out wrong.
    // Once both are in, it fits before paint; until then, as when the chat
    // opens faster than the chunk arrives, it shows unfit for a moment.
    if (pretext && document.fonts.status === 'loaded') fit(pretext)
    else
      void Promise.all([loadShrinkwrap(), document.fonts.ready]).then(
        ([module]) => {
          if (!cancelled) fit(module)
        },
        // Unfitted is a fair fallback when the chunk will not load
        () => {},
      )

    return () => {
      cancelled = true
      observer?.disconnect()
      element.style.width = ''
    }
  }, [text])

  return ref
}

export default useShrinkwrap
