import { useEffect, useEffectEvent, useRef } from 'react'

import type { Car } from '@/modules/data/cars'
import { closeCarSheet } from '@/utils/carSheet'
import { getInputModality } from '@/utils/inputModality'
import prefersReducedMotion from '@/utils/prefersReducedMotion'

/**
 * What the list does as the car sheet over it closes.
 *
 * The modal hands a key's focus back to the card that opened the sheet, which
 * a step through it has since left behind: the list goes to the car last shown
 * instead, focused only for a key, as a tap would ring it.
 *
 * Some things the sheet asks of the list have to wait for it to close, as
 * filters set while it is open would go into the car's address and leave with
 * it. The function returned closes the sheet and calls `afterClose` once it
 * has, and the list that changes takes the scroll rather than the car.
 */
export default function useSheetReturn<Args extends unknown[]>(
  sheetCar: Car | undefined,
  afterClose: (...args: Args) => void,
): (...args: Args) => void {
  const openedOn = useRef(sheetCar)
  const lastShown = useRef(sheetCar)
  const waiting = useRef<Args | null>(null)
  const runWaiting = useEffectEvent(afterClose)

  useEffect(() => {
    const last = lastShown.current
    lastShown.current = sheetCar
    if (sheetCar) {
      if (!last) openedOn.current = sheetCar
      return
    }
    if (!last) return
    const args = waiting.current
    if (!args && last.id === openedOn.current?.id) return
    // A task later: the browser puts back the list's scroll as of opening
    // once the back's popstate is done, which Next renders in, and would cut
    // a scroll short
    const timer = setTimeout(() => {
      if (args) {
        waiting.current = null
        runWaiting(...args)
      } else {
        bringCardIntoView(last.id)
      }
    })
    return () => clearTimeout(timer)
  }, [sheetCar])

  return (...args) => {
    const closing = waiting.current !== null
    waiting.current = args
    // Once: a second back before the first has landed would leave the list too
    if (!closing) closeCarSheet()
  }
}

// Smooth, so the list is seen to move from where the sheet opened
const bringCardIntoView = (id: string) => {
  const card = document.getElementById(id)
  if (!card) return
  card.scrollIntoView({
    block: 'center',
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
  })
  if (getInputModality() === 'keyboard') card.focus({ preventScroll: true })
}
