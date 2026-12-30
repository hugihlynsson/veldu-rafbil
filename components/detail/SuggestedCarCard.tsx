import type { FunctionComponent, ReactNode } from 'react'
import clsx from 'clsx'
import Image from 'next/image'
import Link from 'next/link'

import type { Car } from '@/modules/data/cars'
import type { TrackedEvent } from '@/modules/analytics/events'
import { carPathOf } from '@/modules/detail/paths'
import addDecimalSeparators from '@/modules/copy/addDecimalSeparators'
import { upTo2x } from '@/modules/photos/upTo2x'
import { photoZoomFromMd } from '@/components/photoZoom'
import TrackedLink from './TrackedLink'

/**
 * The list the cards go in: rows on a phone, three across from md. Its
 * section is a container, so text too large for three goes two across.
 */
export const suggestedCarList =
  '@container mt-3 -mx-0.5 mb-0 p-0 list-none grid gap-3 md:mx-0 md:grid-cols-3 md:@max-tiles:grid-cols-2'

/**
 * The photo's `sizes` on a card stacked by a zoomed-in page, where it is the
 * card's width rather than the row's 128px. Under 308px, where a card stacks
 * at normal text size: a page that narrow is always a zoomed one, as no phone
 * is under 320px at its own scale, so no one else fetches the larger photo.
 */
export const stackedPhotoSizes = '(max-width: 307px) calc(100vw - 2rem)'

interface Action {
  href: string
  rel?: string
  label: string
  /** Its words from md up, and on a stacked card, where they fit beside nothing */
  text: string
  /** In the words' place on a phone's row, where they would squeeze the name */
  icon: ReactNode
  /** Before the words too wherever they show, as the comparison's pluses are */
  iconWithText?: boolean
  tracked?: { event: TrackedEvent; fathomEvent: string }
}

interface Props {
  car: Car
  /** The photo's sizes where the cards are not the car page's three */
  sizes?: string
  className?: string
  /** Why it is offered, in place of its price and range */
  reason?: string
  /** None where the page has nothing to do with the car but open it */
  action?: Action
}

// A list too narrow for rows, from large text or zoom, stacks each card on a
// phone: the photo on top, the text under it, and the action under that with
// its words, as it has them from md
const actionClassName =
  'relative z-1 shrink-0 self-center mr-3 inline-flex items-center justify-center w-8 h-8 text-sm font-semibold rounded-full border border-line-chip bg-lab text-tint no-underline transition duration-100 hover:bg-cloud active:scale-93 active:duration-75 max-md:@max-card-row:self-start max-md:@max-card-row:w-auto max-md:@max-card-row:h-auto max-md:@max-card-row:ml-3 max-md:@max-card-row:mb-3 max-md:@max-card-row:py-1 md:self-start md:w-auto md:h-auto md:mx-1 md:py-1'

const CardAction: FunctionComponent<{ action: Action }> = ({ action }) => {
  const actionClasses = clsx(
    actionClassName,
    // The icon's side a touch tighter, as its box is emptier than a letter's
    action.iconWithText
      ? 'max-md:@max-card-row:gap-1.5 max-md:@max-card-row:pl-2.5 max-md:@max-card-row:pr-3 md:gap-1.5 md:pl-2.5 md:pr-3'
      : 'max-md:@max-card-row:px-3 md:px-3',
  )
  const actionContent = (
    <>
      <span
        className={clsx(
          'flex',
          !action.iconWithText && 'max-md:@max-card-row:hidden md:hidden',
        )}
      >
        {action.icon}
      </span>
      <span className="hidden max-md:@max-card-row:inline md:inline">
        {action.text}
      </span>
    </>
  )

  // Every action opens a comparison, whose prefetch fetches nothing a
  // tap could use, as comparisonPath says
  return action.tracked ? (
    <TrackedLink
      href={action.href}
      prefetch={false}
      rel={action.rel}
      aria-label={action.label}
      className={actionClasses}
      {...action.tracked}
    >
      {actionContent}
    </TrackedLink>
  ) : (
    <Link
      href={action.href}
      prefetch={false}
      rel={action.rel}
      aria-label={action.label}
      className={actionClasses}
    >
      {actionContent}
    </Link>
  )
}

/**
 * A car offered beside the ones on the page.
 * The whole card opens the car's page; the button over it does the action.
 */
const SuggestedCarCard: FunctionComponent<Props> = ({
  car,
  sizes = `${stackedPhotoSizes}, (max-width: 767px) 128px, 210px`,
  className,
  reason,
  action,
}) => (
  <li
    className={clsx(
      'group relative flex items-center gap-3 rounded-card overflow-hidden transition-colors duration-200 hover:bg-shade max-md:@max-card-row:flex-wrap md:flex-col md:items-stretch md:overflow-visible md:hover:bg-transparent',
      className,
    )}
  >
    {/* Beside the name, flush to the card with its border drawn over it.
        Above the name it needs no border, and the card's larger corner
        would clip the photo's own */}
    <div className="w-[128px] aspect-[3/2] shrink-0 self-stretch overflow-hidden max-md:@max-card-row:w-full md:w-full md:rounded-lg">
      <Image
        alt=""
        sizes={upTo2x(sizes)}
        src={`/images/${car.heroImageName}.jpg`}
        width={128}
        height={85}
        // Still while the action, the li's only direct link, is hovered,
        // as that does not open the car
        className={clsx(
          'w-full h-full object-cover md:group-has-[>a:hover]:scale-100',
          photoZoomFromMd,
        )}
      />
    </div>
    <div
      className={clsx(
        'flex-1 min-w-0 py-2 text-balance max-md:@max-card-row:basis-full max-md:@max-card-row:px-3 max-md:@max-card-row:py-0 md:p-0 md:px-1',
        // The action's inset from the card's edge, where there is none
        !action && 'pr-3 max-md:@max-card-row:pb-3',
      )}
    >
      <Link
        href={carPathOf(car)}
        className="text-base font-semibold leading-tight text-tint no-underline after:absolute after:inset-0 after:rounded-card after:border after:border-line md:after:border-0"
      >
        {car.make} <span className="font-normal">{car.model}</span>
      </Link>
      {reason ? (
        <div className="mt-1 text-sm leading-snug font-medium text-stone text-pretty">
          {reason}
        </div>
      ) : (
        <div className="mt-1 text-sm leading-snug font-medium text-stone">
          {/* On the narrowest phones it breaks between the two */}
          <span className="whitespace-nowrap">
            {addDecimalSeparators(car.priceWithGrant)} kr. ·
          </span>{' '}
          <span className="whitespace-nowrap">{car.range} km</span>
        </div>
      )}
    </div>
    {action && <CardAction action={action} />}
  </li>
)

export default SuggestedCarCard
