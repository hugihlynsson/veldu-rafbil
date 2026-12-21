'use client'

import {
  useEffect,
  useRef,
  type FunctionComponent,
  type ReactNode,
} from 'react'

import { isListShown } from '@/utils/carSheet'
import { track } from '@/utils/track'

interface Props {
  /** The car whose page it is on */
  car: string
  /** The cars offered in it, in order */
  offered: string[]
  className?: string
  children: ReactNode
}

// The first card clear of the chat's bar, which stands over the page's foot
const CLEAR_PX = 160
// So a flick past it to the foot of the page is not a look at it
const DWELL_MS = 1_000

/** The list of similar cars, which says once when it has been looked at */
const SimilarSeen: FunctionComponent<Props> = ({
  car,
  offered,
  className,
  children,
}) => {
  const ref = useRef<HTMLUListElement>(null)
  const cars = offered.join('/')

  useEffect(() => {
    const list = ref.current
    // The sheet draws the car it steps from again, inert, as it slides out
    if (!list || list.closest('[inert]')) return
    let timer: ReturnType<typeof setTimeout> | undefined
    const observer = new IntersectionObserver(
      (entries) => {
        clearTimeout(timer)
        if (!entries.at(-1)?.isIntersecting) return
        timer = setTimeout(() => {
          observer.disconnect()
          track({
            name: 'similar_seen',
            car,
            cars: cars.split('/'),
            ...(isListShown() && { sheet: true }),
          })
        }, DWELL_MS)
      },
      { rootMargin: `0px 0px -${CLEAR_PX}px 0px` },
    )
    observer.observe(list)
    return () => {
      clearTimeout(timer)
      observer.disconnect()
    }
  }, [car, cars])

  return (
    <ul ref={ref} className={className}>
      {children}
    </ul>
  )
}

export default SimilarSeen
