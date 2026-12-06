'use client'

import React from 'react'
import clsx from 'clsx'
import { trackEvent } from 'fathom-client'
import Link from 'next/link'

import type { Car } from '@/modules/data/cars'
import { carName, carSlug } from '@/modules/data/getCarId'
import { comparisonPathOf } from '@/modules/detail/paths'
import { listNames } from '@/modules/copy/listNames'
import { getConversationId } from '@/utils/chatStorage'
import { rememberListSearch } from '@/utils/listReturn'
import { track } from '@/utils/track'

interface Props {
  cars: ReadonlyArray<Car>
  animate: boolean
}

/**
 * A link from an answer to the comparison of the cars it recommends, a line
 * under their cards rather than a block of its own
 */
const CompareAnswerCars: React.FunctionComponent<Props> = ({
  cars,
  animate,
}) => (
  // Drawn up to the cards it is about, its tap area kept
  <div className={clsx('px-5 -mt-2 mb-4', animate && 'animate-follow-up-in')}>
    <Link
      href={comparisonPathOf(cars)}
      // Prefetches nothing a tap could use, as comparisonPath says
      prefetch={false}
      // Opening with the words shown, so it can be named by them
      aria-label={`Bera þá saman: ${listNames(cars.map((car) => carName(car, cars)))}`}
      onClick={() => {
        // The chat is on a car's page and a comparison too, whose own query
        // is not the list's to go back to
        if (window.location.pathname === '/') {
          rememberListSearch(window.location.search)
        }
        trackEvent('Comparison opened from chat')
        track({
          name: 'comparison_opened',
          cars: cars.map(carSlug),
          source: 'chat',
          conversationId: getConversationId(),
        })
      }}
      className="group inline-flex items-center gap-1.5 py-1 text-sm font-semibold text-tint no-underline transition-colors duration-150 hover:text-stone"
    >
      Bera þá saman
      <span
        aria-hidden
        className="transition-transform duration-200 group-hover:translate-x-0.5"
      >
        →
      </span>
    </Link>
  </div>
)

export default CompareAnswerCars
