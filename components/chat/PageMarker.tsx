'use client'

import React from 'react'
import clsx from 'clsx'
import Link from 'next/link'

import { carName } from '@/modules/data/getCarId'
import { pagePath } from '@/modules/detail/paths'
import { resolveSlugs } from '@/modules/detail/slugs'

interface Props {
  slugs: ReadonlyArray<string>
  /** The page being shown, which a link would only reload */
  current: boolean
}

/**
 * A rule across the chat where a car's page or a comparison came into the
 * conversation, over the question that brought it, so one that reads as being
 * about "him" or "them" names the cars it means. On a page not yet asked
 * about, it waits at the foot of the chat for the question that will bring it.
 */
const PageMarker: React.FunctionComponent<Props> = ({ slugs, current }) => {
  // A stored conversation can name a car that has since left the list
  const { cars, slugs: resolvedSlugs } = resolveSlugs(slugs)
  if (cars.length === 0) return null

  const names = cars.map((car) => carName(car, cars)).join(', ')
  // A name alone reads as the car; a list of them needs saying what it is
  const label =
    cars.length === 1 ? (
      names
    ) : (
      <>
        <span className="font-semibold">Samanburður:</span> {names}
      </>
    )
  const text =
    'min-w-0 text-xs leading-snug font-medium text-stone text-balance text-center'

  return (
    <div
      // Comes in with the question it stands over, so it has no entrance
      // of its own
      className="flex items-center gap-3 self-stretch mb-4"
    >
      <span aria-hidden className="h-px flex-1 bg-line" />
      {current ? (
        <span className={text}>{label}</span>
      ) : (
        <Link
          href={pagePath(resolvedSlugs)}
          // A comparison's prefetches nothing a tap could use, as
          // comparisonPath says; a car's page is worth one
          prefetch={resolvedSlugs.length > 1 ? false : undefined}
          className={clsx(
            text,
            'no-underline transition-colors duration-100 hover:text-tint',
          )}
        >
          {label}
        </Link>
      )}
      <span aria-hidden className="h-px flex-1 bg-line" />
    </div>
  )
}

export default PageMarker
