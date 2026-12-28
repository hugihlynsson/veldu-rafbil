'use client'

import type { FunctionComponent } from 'react'
import { trackEvent } from 'fathom-client'

import type { Car } from '@/modules/data/cars'
import { carSlug } from '@/modules/data/getCarId'
import addDecimalSeparators from '@/modules/copy/addDecimalSeparators'
import { sellerLink } from '@/modules/sellerLink'
import { track } from '@/utils/track'
import LinkPill from './LinkPill'

interface Props {
  car: Car
  /** Price per km of range in the badge, when that is what the list ranks by */
  showValue?: boolean
  compact?: boolean
  /** Without the badge, for a column too narrow to hold it beside the price */
  bare?: boolean
  className?: string
  /** The car's name, read before the price where nothing in the link says whose it is */
  label?: string
}

// Kept from a screen reader, which reads it out as an arrow; the description
// says in words where the link goes
const arrow = <span aria-hidden> ↗</span>

/** A car's price after the grant, as a link to the seller */
const PricePill: FunctionComponent<Props> = ({
  car,
  showValue,
  compact,
  bare,
  className,
  label,
}) => (
  <LinkPill
    className={className}
    href={sellerLink(car.sellerUrl)}
    external
    compact={compact}
    extra={
      bare
        ? undefined
        : (car.expectedDelivery && car.hasGrant && (
            <>áætlað verð með styrk{arrow}</>
          )) ||
          (car.expectedDelivery && <>áætlað verð{arrow}</>) ||
          (showValue &&
            `${car.hasGrant ? 'með styrk ' : ''}${addDecimalSeparators(
              Math.round(car.pricePerKm),
            )} kr. á km.`) ||
          (car.hasGrant && 'með styrk') ||
          undefined
    }
    description="(á vef seljanda, opnast í nýjum flipa)"
    title={
      car.hasGrant
        ? `Fullt verð án styrks: ${addDecimalSeparators(car.price)} kr.`
        : undefined
    }
    onClick={() => {
      trackEvent('Seller clicked')
      track({ name: 'seller_clicked', car: carSlug(car) })
    }}
  >
    {/* One flex item with its arrow, which on its own would lose the space
        before it and could wrap away from the price */}
    <span>
      {label && <span className="sr-only">{label}: </span>}
      {addDecimalSeparators(car.priceWithGrant)} kr.
      {(bare || !car.expectedDelivery) && arrow}
    </span>
  </LinkPill>
)

export default PricePill
