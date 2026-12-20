import { useEffect, useState } from 'react'

const scrollerOf = (element: HTMLElement): HTMLElement | null => {
  for (let node = element.parentElement; node; node = node.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(node).overflowY)) return node
  }
  return null
}

// In view once no more than a fractional scroll's sliver is cut off, and out
// again only once it is clearly gone, so a bounce at the end of a scroll does
// not flick what it shows in and out
const SHOW_WITHIN = 4
const HIDE_PAST = 16

/**
 * Whether an element is in view in the scroller it sits in. The scroller's
 * bottom padding is left for what stands over its foot, like the chat's
 * input, so what is under that is not in view. All but `lead` pixels of it:
 * the element counts as in view that much before it is wholly clear. Returns
 * a ref callback for the element along with it.
 */
const useInView = (lead = 0) => {
  const [element, setElement] = useState<HTMLElement | null>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    if (!element) return
    const root = scrollerOf(element)
    const padding = root ? parseFloat(getComputedStyle(root).paddingBottom) : 0
    const covered = Math.max(0, padding - lead)
    let first = true
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1)
        if (!entry) return
        const cut =
          entry.boundingClientRect.height - entry.intersectionRect.height
        // One taller than the view can never be wholly in it, so filling
        // the view counts too
        const fills =
          entry.rootBounds !== null &&
          entry.intersectionRect.height >= entry.rootBounds.height * 0.95
        // The first reading has nothing to hold to, so it splits the band
        const held = first ? cut <= HIDE_PAST : undefined
        first = false
        setInView((was) =>
          !entry.isIntersecting
            ? false
            : cut <= SHOW_WITHIN || fills
              ? true
              : cut > HIDE_PAST
                ? false
                : (held ?? was),
        )
      },
      {
        root,
        rootMargin: `0px 0px -${covered}px 0px`,
        // Every half percent, so the cut is heard within SHOW_WITHIN up to
        // 800px tall, past which a room fills any view it is in
        threshold: Array.from({ length: 201 }, (_, step) => step / 200),
      },
    )
    observer.observe(element)
    return () => {
      observer.disconnect()
      setInView(false)
    }
  }, [element, lead])

  return { ref: setElement, inView }
}

export default useInView
