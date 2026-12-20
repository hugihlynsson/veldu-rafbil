import { useRef, useState } from 'react'
import { getInputModality } from '@/utils/inputModality'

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
  // claims it as it arrives: the chat shut, or, once the chat has been
  // cleared, an input, which only a keyboard is handed, as it widens and
  // offers its questions for a focus nobody asked for
  const arrive = (node: HTMLElement | null, onlyForKeyboard: boolean) => {
    if (!node || !shouldFocus.current) return
    shouldFocus.current = false
    if (onlyForKeyboard && getInputModality() !== 'keyboard') return
    node.focus({ preventScroll: true })
  }

  return {
    ref,
    /** Hands the focus back to the bar on the page as the chat closes */
    release: ({ returnFocus }: { returnFocus: boolean }) => {
      // Not on a touch screen, where it raises no keyboard and shows nothing
      shouldFocus.current = returnFocus && getInputModality() !== 'touch'
      setShowFocusRing(false)
    },
    inputProps: {
      inputRef: (node: HTMLInputElement | null) => {
        ref.current = node
        arrive(node, true)
      },
      previewRef: (node: HTMLButtonElement | null) => arrive(node, false),
      value: draft,
      onValueChange: setDraft,
      showFocusRing,
      onFocusRingChange: setShowFocusRing,
    },
  }
}

export default useComposer
