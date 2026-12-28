import type { FunctionComponent } from 'react'
import clsx from 'clsx'

import { driveLabels } from '@/modules/data/drives'
import { formatKmPerMinute } from '@/modules/data/getKmPerMinutesCharged'
import { fixedText, numberText } from '@/modules/copy/decimalText'
import { toHorsepower } from '@/modules/data/horsepower'
import type { Car } from '@/modules/data/cars'

interface Props {
  car: Car
  /** A step smaller from md, for a card a third of the page wide */
  smallFromMd?: boolean
  /** Where it sits: the figures set none of their own margins */
  className?: string
}

const label =
  'uppercase text-eyebrow font-semibold tracking-wider mb-0.75 text-stone'
const detail = 'mt-0.5 text-xs text-stone font-medium'

/** The three figures a car's card leads with, each over a detail of its own */
const CarFigures: FunctionComponent<Props> = ({
  car,
  smallFromMd,
  className,
}) => {
  const value = clsx('text-2xl font-normal', smallFromMd && 'md:text-xl')

  return (
    <div className={clsx('@container', className)}>
      <div className="flex justify-between @max-tight:flex-wrap @max-tight:gap-y-4">
        <div className="mr-2 xs:mr-4 basis-1/3">
          <div className={label}>0–100 km/klst</div>
          <div className={value}>{fixedText(car.acceleration, 1)} s</div>
          <div className={detail} title={`Afl (${toHorsepower(car.power)} hö)`}>
            {car.power} kW<span className="sr-only"> afl</span>
          </div>
        </div>

        <div className="mr-2 xs:mr-4 basis-1/3 shrink-0">
          <div className={label}>Rafhlaða</div>
          <div className={value}>{numberText(car.capacity)} kWh</div>
          <div
            className={detail}
            title={`Meðaldrægniaukning á milli 10–80% á hröðustu hleðslu (${car.timeToCharge10To80} mín)`}
          >
            {formatKmPerMinute(car.kmPerMinuteCharged)} km/mín
            <span className="sr-only">
              {' '}
              meðaldrægniaukning á hröðustu hleðslu
            </span>
          </div>
        </div>

        <div className="mr-0 basis-1/3" title="Samkvæmt WLTP prófunum">
          <div className={label}>Drægni</div>
          <div className={value}>
            {car.range} km<span className="sr-only"> samkvæmt WLTP</span>
          </div>
          <div className={detail} title={driveLabels[car.drive]}>
            {car.drive}
            <span className="sr-only">, {driveLabels[car.drive]}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CarFigures
