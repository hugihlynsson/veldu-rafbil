import { useRef, useState } from 'react'
import { getInputModality } from '@/utils/inputModality'

/**
 * What the chat input holds that has to outlive it. One input stands on the
 * page and another in the dialog, as showModal() makes everything outside the
 * dialog inert, so each move between them is a new element.
 */
const useComposer = () => {
  const ref = useRef<HTMLInputElement>(null)
  const cameFrom = useRef<HTMLElement | null>(null)
  const [draft, setDraft] = useState<string>('')
  const [showFocusRing, setShowFocusRing] = useState<boolean>(false)

  return {
    ref,
    /** Notes where the focus was as it arrived on the bar on the page */
    // Only a keyboard's: after a tap or a click it is whatever happened to
    // be focused last, which the reader has long left
    arrivedFrom: (from: EventTarget | null) => {
      cameFrom.current =
        getInputModality() === 'keyboard' && from instanceof HTMLElement
          ? from
          : null
    },
    /**
     * Lets go of the bar as the chat closes. The bar on the page is part of
     * the chat and never focused while it is shut, so the focus goes back to
     * where it was before the bar, as it would to what opened a dialog.
     */
    release: ({ returnFocus }: { returnFocus: boolean }) => {
      const from = cameFrom.current
      cameFrom.current = null
      setShowFocusRing(false)
      if (returnFocus && from?.isConnected) from.focus()
    },
    inputProps: {
      inputRef: ref,
      value: draft,
      onValueChange: setDraft,
      showFocusRing,
      onFocusRingChange: setShowFocusRing,
    },
  }
}

export default useComposer
