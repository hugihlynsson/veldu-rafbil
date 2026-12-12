import {
  type MouseEvent,
  type RefObject,
  useEffect,
  useEffectEvent,
  useState,
} from 'react'
import { preload } from 'react-dom'
import { getImageProps } from 'next/image'

import type { Car } from '@/modules/data/cars'
import { carSlug } from '@/modules/data/getCarId'
import type { SheetStep } from '@/modules/detail/sheetStep'
import { carAtPath } from '@/modules/detail/slugs'
import { neighboursOf } from '@/modules/list/neighbours'
import { heroImageProps } from '@/components/detail/heroImage'
import { prefetchCarReview } from '@/utils/carFiles'
import { isPlainClick, sheetStepOf, showCarSheet } from '@/utils/carSheet'
import { track } from '@/utils/track'

/**
 * Every way another car takes the sheet's place: a step to the car either
 * side of it in the list as sorted and filtered, by its button or ←→, and a
 * link to another car's page wherever the sheet has one. Each is in place in
 * history, so closing the sheet is always back to the list.
 */
export default function useSheetNavigation(
  car: Car,
  shown: ReadonlyArray<Car>,
  panelRef: RefObject<HTMLElement | null>,
) {
  const { previous, next } = neighboursOf(shown, car)
  // Which way the car came in, so what is under its photo slides from that side
  const [arrival, setArrival] = useState<SheetStep | null>(null)

  // From the address rather than the render, which a second quick press can beat
  const step = (to: SheetStep, method: 'key' | 'button') => {
    const other = neighboursOf(
      shown,
      carAtPath(window.location.pathname) ?? car,
    )[to]
    if (!other) return
    setArrival(to)
    track({
      name: 'car_sheet_stepped',
      car: carSlug(other),
      direction: to,
      method,
    })
    showCarSheet(other, 'replace')
  }

  const stepByKey = useEffectEvent((event: KeyboardEvent) => {
    const to = sheetStepOf(event, panelRef.current?.closest('dialog'))
    if (!to) return
    event.preventDefault()
    step(to, 'key')
  })

  // On the window: a click on the sheet's text leaves the focus on the body
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => stepByKey(event)
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  // A step swaps the photo at once, rather than leaving the last one up
  // until the next has loaded, so the next is fetched before it is asked for,
  // and its review with it
  useEffect(() => {
    for (const other of [previous, next]) {
      if (!other) continue
      prefetchCarReview(carSlug(other))
      const { props } = getImageProps(heroImageProps(other, true))
      preload(props.src, {
        as: 'image',
        imageSrcSet: props.srcSet,
        imageSizes: props.sizes,
        fetchPriority: 'low',
      })
    }
  }, [previous, next])

  // Captured, so none leaves the sheet for a page with the list gone from
  // under it: a Link navigates in its own click unless that is prevented first
  const openLinkedCar = (event: MouseEvent) => {
    if (!isPlainClick(event) || !(event.target instanceof Element)) return
    const link = event.target.closest('a')
    if (!link || link.origin !== window.location.origin || link.target) return
    const other = carAtPath(link.pathname)
    // The expand button links to this car, and opens its page on its own
    if (!other || other.id === car.id) return
    event.preventDefault()
    setArrival(null)
    showCarSheet(other, 'replace')
  }

  return { previous, next, arrival, step, openLinkedCar }
}
