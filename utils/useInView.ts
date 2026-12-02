import { useState } from 'react'

const scrollerOf = (element: HTMLElement): HTMLElement | null => {
  for (let node = element.parentElement; node; node = node.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(node).overflowY)) return node
  }
  return null
}

/**
 * Whether an element is in view in the scroller it sits in, all but the
 * sliver a fractional scroll can leave off. The scroller's bottom padding is
 * left for what stands over its foot, like the chat's input, so what is under
 * that is not in view. Returns a ref callback for the element along with it.
 */
const useInView = () => {
  const [inView, setInView] = useState(false)

  const ref = (element: HTMLElement | null) => {
    if (!element) return
    const root = scrollerOf(element)
    const covered = root ? parseFloat(getComputedStyle(root).paddingBottom) : 0
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1)
        if (!entry) return
        // One taller than the view can never be 95% in it, so filling the
        // view counts too
        const fills =
          entry.rootBounds !== null &&
          entry.intersectionRect.height >= entry.rootBounds.height * 0.95
        setInView(
          entry.isIntersecting && (entry.intersectionRatio >= 0.95 || fills),
        )
      },
      {
        root,
        rootMargin: `0px 0px -${covered}px 0px`,
        // Fine-grained, so one too tall to reach 95% still reports as it
        // comes to fill the view
        threshold: Array.from({ length: 21 }, (_, step) => step / 20),
      },
    )
    observer.observe(element)
    return () => {
      observer.disconnect()
      setInView(false)
    }
  }

  return { ref, inView }
}

export default useInView
