'use client'

import type { FunctionComponent, KeyboardEvent } from 'react'
import { useEffectEvent, useLayoutEffect, useRef, useState } from 'react'
import clsx from 'clsx'
import Image from 'next/image'

import { photosNeededAt, type CarPhoto } from '@/modules/detail/photos'
import { stepOfKey, type SheetStep } from '@/modules/detail/sheetStep'
import ChevronIcon from '@/components/ChevronIcon'
import { takesArrowKeys } from '@/utils/carSheet'
import { getInputModality } from '@/utils/inputModality'
import prefersReducedMotion from '@/utils/prefersReducedMotion'
import { track } from '@/utils/track'
import { photoProps } from './photoProps'

interface Props {
  photos: ReadonlyArray<CarPhoto>
  /** The car's slug, which its photos are counted under */
  car: string
  sheet?: boolean
  className?: string
  /** While it is under another car's, fading in over it */
  inert?: boolean
  /** Once the first photo has loaded or failed */
  onFirstSettled?: () => void
  onShow?: (image: string) => void
  onAnimationEnd?: () => void
}

type Method = 'swipe' | 'button' | 'key'

const steps = {
  previous: { label: 'Fyrri mynd', chevron: 'left', by: -1 },
  next: { label: 'Næsta mynd', chevron: 'right', by: 1 },
} as const

/**
 * Slides the photos in from where they were before the strip jumped. A smooth
 * scroll sets its own pace, and starts over from a standstill at each press;
 * these add up. The curve is quick off the mark but keeps an even speed, as one
 * that brakes early would all but stop between two presses.
 */
const slideIn = (strip: HTMLElement, distance: number) => {
  for (const { firstElementChild } of strip.children) {
    firstElementChild?.animate(
      { transform: [`translateX(${distance}px)`, 'translateX(0)'] },
      {
        duration: 350,
        easing: 'cubic-bezier(0.2, 0, 0.6, 1)',
        composite: 'add',
      },
    )
  }
}

/**
 * A car's photos side by side, swiped by the browser's own scrolling. Only the
 * first is in the page to begin with, so the rest cost its load nothing: the
 * second follows once the first is in, and each of the others once someone
 * moves to the one before it.
 */
const CarPhotos: FunctionComponent<Props> = ({
  photos,
  car,
  sheet,
  className,
  inert,
  onFirstSettled,
  onShow,
  onAnimationEnd,
}) => {
  const stripRef = useRef<HTMLDivElement>(null)
  const counted = useRef(new Set([0]))
  const [shown, setShown] = useState(0)
  const [fetched, setFetched] = useState(1)
  const [focusedByKey, setFocusedByKey] = useState(false)

  const fetchFor = (position: number) =>
    setFetched((count) => Math.max(count, photosNeededAt(position)))

  const show = (index: number, method: Method) => {
    const photo = photos[index]
    if (!photo || index === shown) return
    setShown(index)
    fetchFor(index)
    onShow?.(photo.image)
    if (counted.current.has(index)) return
    counted.current.add(index)
    track({
      name: 'car_photo_shown',
      car,
      photo: photo.kind,
      method,
      ...(sheet && { sheet }),
    })
  }

  const step = (to: SheetStep, method: Method) => {
    const strip = stripRef.current
    const index = shown + steps[to].by
    if (!strip || !photos[index]) return
    const from = strip.scrollLeft
    strip.scrollLeft = index * strip.clientWidth
    if (!prefersReducedMotion()) slideIn(strip, strip.scrollLeft - from)
    show(index, method)
  }

  const onScroll = () => {
    const strip = stripRef.current
    if (!strip?.clientWidth) return
    const position = strip.scrollLeft / strip.clientWidth
    fetchFor(position)
    show(Math.round(position), 'swipe')
  }

  const catchUp = useEffectEvent(() => {
    if (inert) return
    if (shown > 0) onShow?.(photos[shown]!.image)
    onScroll()
  })

  // No scroll tells of a swipe made before the page hydrated, nor of the photo
  // still in view as the sheet steps back to a car
  useLayoutEffect(() => catchUp(), [inert])

  // Prevented even at either end, where the sheet would step to another car
  const onKeyDown = (event: KeyboardEvent) => {
    const to = stepOfKey(event)
    if (!to) return
    event.preventDefault()
    step(to, 'key')
  }

  const images = photos.slice(0, fetched).map((photo, index) => (
    <Image
      key={photo.kind}
      {...photoProps(photo.image, sheet)}
      alt={photo.alt}
      // Not `preload` on the page, whose <link> starts the photo at low
      // priority behind the scripts; React preloads an eager image at its own
      {...(index > 0
        ? { loading: 'eager', fetchPriority: 'low' }
        : sheet
          ? { preload: true }
          : { loading: 'eager', fetchPriority: 'high' })}
      className="w-full h-auto block"
      onLoad={
        index > 0
          ? undefined
          : () => {
              setFetched((count) => Math.max(count, 2))
              onFirstSettled?.()
            }
      }
    />
  ))

  const rounded = !sheet && 'md:rounded-lg'

  if (photos.length < 2) {
    return (
      <div
        inert={inert}
        className={clsx('overflow-hidden bg-cloud', rounded, className)}
        // Not the image's own onError, for which next/image fetches it again
        onErrorCapture={onFirstSettled}
        onAnimationEnd={onAnimationEnd}
      >
        {images}
      </div>
    )
  }

  return (
    <div
      inert={inert}
      className={clsx('isolate', className)}
      onAnimationEnd={onAnimationEnd}
    >
      <div className="relative">
        {/* Its focus handler only notes how the focus came, and is no control */}
        {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
        <section
          ref={stripRef}
          aria-label="Myndir"
          // A strip that scrolls has to take the focus for the keys to scroll it,
          // which Safari leaves to the page
          // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
          tabIndex={0}
          // Not after a click, which leaves ←→ to the sheet as on any other photo.
          // :focus-visible cannot tell, as the key press itself turns it on.
          {...(focusedByKey && takesArrowKeys)}
          onFocus={() => setFocusedByKey(getInputModality() === 'keyboard')}
          className={clsx(
            'peer flex overflow-x-auto overflow-y-hidden overscroll-x-contain snap-x snap-mandatory no-scrollbar outline-none',
            rounded,
          )}
          onScroll={onScroll}
        >
          {photos.map((photo, index) => (
            <div
              key={photo.kind}
              className="w-full shrink-0 snap-start snap-always"
              onErrorCapture={index === 0 ? onFirstSettled : undefined}
            >
              {/* What slideIn moves, as moving the slide would move its snap */}
              <div className="h-full bg-cloud">{images[index]}</div>
            </div>
          ))}
        </section>
        {/* The strip's focus ring, over the photos, which would cover a shadow
            of its own. Two-toned, as either tone alone is lost on some photo;
            one of these is always 3:1 against what is under it */}
        <div
          aria-hidden
          className={clsx(
            'hidden absolute inset-0 pointer-events-none border-2 border-sky outline-2 outline-on-sky -outline-offset-4 forced-colors:outline-[Canvas] peer-focus-visible:block',
            rounded,
          )}
        />
      </div>

      {/* At the photo's foot, or over the chat bar while that is off screen */}
      <div className="sticky bottom-20 z-1 h-0">
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center rounded-full border border-edge bg-glass/70 backdrop-blur-md text-tint shadow-(--shadow-chip) md:bottom-4">
          <StepButton
            to="previous"
            ends={shown === 0}
            onStep={step}
            onKeyDown={onKeyDown}
          />
          <div
            aria-hidden
            className="flex gap-1.5 px-1 pointer-coarse:px-2.5 pointer-coarse:py-2"
          >
            {photos.map((photo, index) => (
              <div
                key={photo.kind}
                className={clsx(
                  'w-1.5 h-1.5 rounded-full bg-tint transition-opacity duration-200',
                  // Without its colours a dot is filled or hollow instead
                  index === shown
                    ? 'forced-colors:bg-[CanvasText]'
                    : 'opacity-30 forced-colors:border forced-colors:opacity-100',
                )}
              />
            ))}
          </div>
          <StepButton
            to="next"
            ends={shown === photos.length - 1}
            onStep={step}
            onKeyDown={onKeyDown}
          />
        </div>
      </div>

      <div aria-live="polite" className="sr-only">
        Mynd {shown + 1} af {photos.length}: {photos[shown]!.alt}
      </div>
    </div>
  )
}

interface StepButtonProps {
  to: SheetStep
  /** At the last photo that way */
  ends: boolean
  onStep: (to: SheetStep, method: 'button') => void
  onKeyDown: (event: KeyboardEvent) => void
}

// aria-disabled rather than disabled, so a press at the end keeps its focus.
// Out of sight on a touch screen, which swipes, but there for a screen reader.
const StepButton: FunctionComponent<StepButtonProps> = ({
  to,
  ends,
  onStep,
  onKeyDown,
}) => (
  <button
    type="button"
    aria-label={steps[to].label}
    aria-disabled={ends}
    className="flex items-center justify-center w-9 h-9 p-0 rounded-full text-tint cursor-pointer transition duration-100 hover:bg-glass/60 active:scale-93 aria-disabled:opacity-40 aria-disabled:cursor-default aria-disabled:hover:bg-transparent aria-disabled:active:scale-100 pointer-coarse:not-focus-visible:sr-only"
    onClick={() => onStep(to, 'button')}
    onKeyDown={onKeyDown}
  >
    <ChevronIcon size={14} direction={steps[to].chevron} />
  </button>
)

export default CarPhotos
