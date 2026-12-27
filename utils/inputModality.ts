import {
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  useEffect,
} from 'react'

type Modality = 'pointer' | 'touch' | 'keyboard'

// :focus-visible will not answer for a text field, and this outlives the chat
// input, which is remounted as it moves in and out of the dialog.
let modality: Modality = 'pointer'
let isTracking = false

export const getInputModality = (): Modality => modality

/**
 * A button pressed by a key or a screen reader rather than pointed at. Asked of
 * the click, as VoiceOver presses with ctrl and alt held, which are passed over
 * below.
 */
export const isPressedByKey = (event: ReactMouseEvent): boolean =>
  event.detail === 0

/**
 * For a button that hands the focus to the next one like it as it goes: Enter
 * held down would press that one too, and so on through them all
 */
export const ignoreHeldKey = (event: ReactKeyboardEvent): void => {
  if (event.repeat) event.preventDefault()
}

const handlePointerDown = (event: PointerEvent) => {
  modality = event.pointerType === 'touch' ? 'touch' : 'pointer'
}

const handleKeyDown = (event: KeyboardEvent) => {
  // A shortcut is aimed at the page, not at moving through it
  if (event.metaKey || event.ctrlKey || event.altKey) return
  modality = 'keyboard'
}

/** Starts tracking once per page; capturing, so no gesture can be hidden */
const useInputModality = (): void => {
  useEffect(() => {
    if (isTracking) return
    isTracking = true
    window.addEventListener('pointerdown', handlePointerDown, {
      capture: true,
      passive: true,
    })
    window.addEventListener('keydown', handleKeyDown, {
      capture: true,
      passive: true,
    })
  }, [])
}

export default useInputModality
