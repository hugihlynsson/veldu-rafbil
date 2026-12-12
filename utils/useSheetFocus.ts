import { type RefObject, useEffect, useRef, useState } from 'react'

import type { Car } from '@/modules/data/cars'
import { getInputModality } from '@/utils/inputModality'

const KEEPS_FOCUS = 'data-keeps-focus'

/** Spread on a control that stays to be pressed again, as a step button does,
 * so it keeps the focus as the car it brought arrives */
export const keepsSheetFocus = { [KEEPS_FOCUS]: '' }

const startsOnClose = () => getInputModality() === 'keyboard'

/**
 * Where the focus starts in the sheet, and where it goes as another car takes
 * the sheet's place, read from its top. The close button for a keyboard; for
 * a tap or a click the panel, as focus moved by script rings what it lands
 * on, and on the panel the keys scroll the sheet. Returns the ref the modal
 * starts from.
 */
export default function useSheetFocus(
  car: Car,
  panelRef: RefObject<HTMLElement | null>,
  closeRef: RefObject<HTMLElement | null>,
): RefObject<HTMLElement | null> {
  const [initialFocusRef] = useState(() =>
    startsOnClose() ? closeRef : panelRef,
  )
  const shownCar = useRef(car)

  // The link that opened the car is gone with the page it was on, so focus
  // needs a new home. Not on arrival, when the modal has already focused
  // where it starts, nor from a step button, which is still there to press.
  useEffect(() => {
    if (shownCar.current === car) return
    shownCar.current = car
    panelRef.current?.scrollTo({ top: 0 })
    if (document.activeElement?.hasAttribute(KEEPS_FOCUS)) return
    const start = startsOnClose() ? closeRef : panelRef
    start.current?.focus({ preventScroll: true })
  }, [car, panelRef, closeRef])

  return initialFocusRef
}
