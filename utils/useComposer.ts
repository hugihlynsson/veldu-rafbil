import { useRef, useState } from 'react'

/**
 * What the chat input holds that has to outlive it. One input stands on the
 * page and another in the dialog, as showModal() makes everything outside the
 * dialog inert, so each move between them is a new element.
 */
const useComposer = () => {
  const ref = useRef<HTMLInputElement>(null)
  const shouldFocus = useRef<boolean>(false)
  const [draft, setDraft] = useState<string>('')
  const [showFocusRing, setShowFocusRing] = useState<boolean>(false)

  // The bar the chat opened from is gone by the time it closes, which is
  // where the dialog would hand the focus back to, so the bar in its place
  // claims it as it arrives
  const previewRef = (node: HTMLButtonElement | null) => {
    if (node && shouldFocus.current) {
      shouldFocus.current = false
      node.focus({ preventScroll: true })
    }
  }

  return {
    ref,
    /** Hands the focus back to the bar on the page as the chat closes */
    release: ({ returnFocus }: { returnFocus: boolean }) => {
      shouldFocus.current = returnFocus
      setShowFocusRing(false)
    },
    inputProps: {
      inputRef: ref,
      previewRef,
      value: draft,
      onValueChange: setDraft,
      showFocusRing,
      onFocusRingChange: setShowFocusRing,
    },
  }
}

export default useComposer
