import { useLayoutEffect, useRef } from 'react'

/**
 * Holds an element where it stood while it fades out, taken out of the flow,
 * so whatever arrives in its place, like an answer's first words, does not
 * push it down a line on its way out. Its offset parent has to be positioned,
 * and be the box it scrolls with.
 */
export default function useLeaveInPlace<T extends HTMLElement>(
  leaving: boolean,
) {
  const ref = useRef<T>(null)
  const top = useRef<number | null>(null)

  // After every render, as a sibling above can move it without a prop of its
  // own changing. The render that starts it leaving has already been pushed
  // down, so it goes back to where the one before left it, before paint.
  useLayoutEffect(() => {
    const node = ref.current
    if (!node) return

    if (!leaving) {
      node.style.removeProperty('position')
      node.style.removeProperty('top')
      node.style.removeProperty('inset-inline')
      top.current = node.offsetTop
      return
    }

    if (top.current === null || node.style.position === 'absolute') return
    node.style.position = 'absolute'
    node.style.top = `${top.current}px`
    node.style.insetInline = '0'
  })

  return ref
}
