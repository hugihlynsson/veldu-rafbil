'use client'

import type { FunctionComponent } from 'react'
import { useLayoutEffect, useRef, useState } from 'react'
import clsx from 'clsx'
import { getImageProps } from 'next/image'

import type { Car } from '@/modules/data/cars'
import { carSlug } from '@/modules/data/getCarId'
import { carPathOf } from '@/modules/detail/paths'
import { similarTo } from '@/modules/detail/similar'
import type { SheetStep } from '@/modules/detail/sheetStep'
import Modal, { panelMotion } from '@/components/Modal'
import CrossIcon from '@/components/CrossIcon'
import ExpandIcon from '@/components/ExpandIcon'
import ChevronIcon from '@/components/ChevronIcon'
import { closeCarSheet, isPlainClick } from '@/utils/carSheet'
import { leavePageBeforeLoad } from '@/utils/pageBeforeLoad'
import { track } from '@/utils/track'
import { useCarHistory, useCarReview } from '@/utils/carFiles'
import useSheetFocus, { keepsSheetFocus } from '@/utils/useSheetFocus'
import useSheetNavigation from '@/utils/useSheetNavigation'
import useSheetPanel from '@/utils/useSheetPanel'
import SheetDetails, { SHEET_TITLE_ID } from './SheetDetails'
import SheetHero from './SheetHero'

/** The chat bar's place in the sheet, and what it offers to ask there */
export interface SheetChat {
  container: HTMLElement
  starters?: ReadonlyArray<string>
}

interface Props {
  car: Car
  /** The list as sorted and filtered, which the sheet steps through */
  shown: ReadonlyArray<Car>
  /** Where the chat bar goes, as showModal() makes the page behind inert */
  onChat: (chat: SheetChat | null) => void
}

// Frosted, so they read over the photo and over the text it scrolls into
const glassButton =
  'flex items-center justify-center p-0 rounded-full border border-edge bg-glass/70 backdrop-blur-md text-tint no-underline cursor-pointer shadow-(--shadow-chip) transition duration-100 hover:bg-glass/90 active:scale-93 active:duration-75'

const sheetButton = clsx(glassButton, 'w-9 h-9')

// aria-disabled rather than disabled, so a press at the end keeps its focus
const stepButton = clsx(
  glassButton,
  'shrink-0 w-11 h-11 aria-disabled:opacity-40 aria-disabled:cursor-default aria-disabled:hover:bg-glass/70 aria-disabled:active:scale-100',
)

// After the panel has started to rise, out from beside it rather than up with it
const stepMotion =
  'shrink-0 opacity-0 transition-[opacity,translate] duration-300 ease-in-cubic group-data-[state=visible]/modal:opacity-100 group-data-[state=visible]/modal:translate-x-0 group-data-[state=visible]/modal:ease-out-cubic group-data-[state=visible]/modal:delay-150 group-data-[state=leaving]/modal:duration-150'

/**
 * What a bounce at the top shows where SheetHero's reflection has faded: the
 * photo's top edge, stretched so tall that the gap is a smear of its first
 * rows. Only the top half: a bounce at the bottom shows the surface.
 */
const overscrollFill = (image: string) => {
  const { src } = getImageProps({
    alt: '',
    src: `/images/${image}.jpg`,
    width: 64,
    height: 43,
  }).props
  return `linear-gradient(var(--color-surface) 0 0) bottom / 100% 50% no-repeat, url("${src}") top / 100% 6000% no-repeat var(--color-surface)`
}

const steps = {
  previous: {
    label: 'Fyrri bíll',
    key: 'ArrowLeft',
    chevron: 'left',
    from: 'translate-x-3',
  },
  next: {
    label: 'Næsti bíll',
    key: 'ArrowRight',
    chevron: 'right',
    from: '-translate-x-3',
  },
} as const

interface StepButtonProps {
  to: SheetStep
  /** The car it steps to, if there is one that way */
  car: Car | undefined
  onStep: (to: SheetStep, method: 'button') => void
}

const StepButton: FunctionComponent<StepButtonProps> = ({
  to,
  car,
  onStep,
}) => (
  <div className={clsx(stepMotion, steps[to].from)}>
    <button
      {...keepsSheetFocus}
      type="button"
      title={car?.label}
      aria-label={steps[to].label}
      aria-keyshortcuts={steps[to].key}
      aria-disabled={!car}
      className={stepButton}
      onClick={(event) => {
        // Safari does not focus a clicked button, and focus left on the body
        // would be moved to close
        event.currentTarget.focus({ preventScroll: true })
        onStep(to, 'button')
      }}
    >
      <ChevronIcon size={16} direction={steps[to].chevron} />
    </button>
  </div>
)

/**
 * A car's page over the list on a desktop, so a look at one car leaves the
 * list where it was. Its review and updates are fetched for the one car, as
 * every car's would grow with the list; the review ahead, as a link to the
 * car is pointed at, since it sits high enough in the sheet to be seen arrive.
 */
const CarSheet: FunctionComponent<Props> = ({ car, shown, onChat }) => {
  const panelRef = useRef<HTMLDivElement>(null)
  const chatSlotRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const path = carPathOf(car)
  const history = useCarHistory(carSlug(car))
  const review = useCarReview(carSlug(car))
  const initialFocusRef = useSheetFocus(car, panelRef, closeRef)
  const { previous, next, arrival, step, openLinkedCar } = useSheetNavigation(
    car,
    shown,
    panelRef,
  )
  // The photo in view, which what a bounce shows is made from
  const [photo, setPhoto] = useState({ car, image: car.heroImageName })
  if (photo.car.id !== car.id) setPhoto({ car, image: car.heroImageName })
  const canStep = Boolean(previous || next)
  useSheetPanel(panelRef)

  // The review's questions come from here, as the list does not have them.
  // Layout, so the bar is in before a paint.
  useLayoutEffect(() => {
    const container = chatSlotRef.current
    if (!container) return
    onChat({ container, starters: review?.questions })
    return () => onChat(null)
  }, [review, onChat])

  return (
    <Modal
      labelledBy={SHEET_TITLE_ID}
      onDone={closeCarSheet}
      initialFocusRef={initialFocusRef}
      returnFocus="keyboard"
      className="items-center data-[state=visible]:backdrop:bg-backdrop-strong"
    >
      {({ close }) => (
        <>
          {/* Its gaps are the backdrop's, which a click there closes */}
          <div className="flex items-center gap-4 pointer-events-none *:pointer-events-auto">
            {canStep && (
              <StepButton to="previous" car={previous} onStep={step} />
            )}
            {/* The car page's photo width, which is the list's content, less
                room at either side for a step button and its gap, kept when
                there are none so the sheet is one width. The sheet's photo
                `sizes` in photoProps.ts is worked out from it. */}
            {/* Scroll padding for the chat bar raised over it, which a link
                tabbed to would otherwise scroll in behind */}
            {/* Only links are clicked here, and Enter on one clicks it too */}
            <div
              ref={panelRef}
              tabIndex={-1}
              onClickCapture={openLinkedCar}
              style={{ background: overscrollFill(photo.image) }}
              className={clsx(
                'relative w-[min(960px,calc(100vw-11.5rem))] max-h-[calc(100dvh-4rem)] overflow-x-hidden overflow-y-auto overscroll-contain scroll-pb-24 outline-none rounded-modal shadow-(--shadow-modal)',
                panelMotion,
              )}
            >
              {/* No height of its own, so the photo starts at the sheet's top */}
              <div data-overscroll-pin className="sticky top-0 z-2 h-0">
                <div className="absolute top-4 right-4 flex gap-2">
                  <a
                    href={path}
                    title="Opna síðu bílsins"
                    aria-label="Opna síðu bílsins"
                    className={sheetButton}
                    onClick={(event) => {
                      // Through track rather than Fathom, whose beacon the load
                      // can cancel: track sends what is waiting as the page hides
                      track({ name: 'car_sheet_expanded', car: carSlug(car) })
                      if (!isPlainClick(event)) return
                      // Loaded in full, as Next would only keep the list under
                      // the address it is already at. In the sheet's place in
                      // history, so back from the page is the list.
                      event.preventDefault()
                      leavePageBeforeLoad('car')
                      window.location.replace(path)
                    }}
                  >
                    <ExpandIcon size={14} />
                  </a>
                  <button
                    ref={closeRef}
                    type="button"
                    aria-label="Loka"
                    className={sheetButton}
                    onClick={close}
                  >
                    <CrossIcon size={12} />
                  </button>
                </div>
              </div>

              {/* Solid, as the panel's own background is the photo's edge */}
              {/* The list behind is the page, with its own landmark and logo.
                  Its end scrolls clear of the chat bar raised over it. */}
              <article className="bg-surface pb-24">
                <SheetHero
                  car={car}
                  shownImage={photo.image}
                  onShow={(image) => setPhoto({ car, image })}
                />
                <SheetDetails
                  car={car}
                  similar={similarTo(car)}
                  review={review ?? undefined}
                  history={history}
                  step={arrival}
                />
              </article>
            </div>
            {canStep && <StepButton to="next" car={next} onStep={step} />}
          </div>
          {/* A step keeps the focus where it is, so nothing else says which
              car it brought */}
          <div aria-live="polite" className="sr-only">
            {car.label}
          </div>
          {/* Beside the panel: its translate would hold the fixed bar inside */}
          <div ref={chatSlotRef} className="contents" />
        </>
      )}
    </Modal>
  )
}

export default CarSheet
