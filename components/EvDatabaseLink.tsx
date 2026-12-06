'use client'

import type { FunctionComponent } from 'react'
import clsx from 'clsx'
import { trackEvent } from 'fathom-client'

import type { Car } from '@/modules/data/cars'
import { carSlug } from '@/modules/data/getCarId'
import { track } from '@/utils/track'

interface Props {
  car: Car
  href: string
  className?: string
}

const EvDatabaseLink: FunctionComponent<Props> = ({ car, href, className }) => (
  <a
    className={clsx(
      'relative inline-block text-sm text-stone no-underline font-medium transition-colors duration-100 hover:underline hover:text-tint',
      className,
    )}
    target="_blank"
    href={href}
    rel="noopener"
    onClick={() => {
      trackEvent('Ev Database Link Clicked')
      track({ name: 'ev_database_clicked', car: carSlug(car) })
    }}
  >
    Nánar <span className="sr-only">um {car.label} </span>á ev-database.org{' '}
    <span aria-hidden>↗</span>
    <span className="sr-only"> (opnast í nýjum flipa)</span>
  </a>
)

export default EvDatabaseLink
