import type { FunctionComponent } from 'react'
import clsx from 'clsx'
import Image from 'next/image'

import { pageColumn } from '@/components/pageColumn'
import CarDetails, { type CarDetailsProps } from './CarDetails'
import PageTop from './PageTop'
import { heroImageProps } from './heroImage'

/**
 * One car's own page: its photo and figures, a review, and the cars like it.
 * The sheet over the list is CarSheet's, and stays out of this file: what it
 * steps with brings every car into the page's script.
 */
const CarView: FunctionComponent<CarDetailsProps> = (details) => (
  <main className="max-w-page mx-auto pb-14 md:pb-24">
    {/* The list's gap from the logo to its intro, which pads its top */}
    <header className={clsx(pageColumn, 'pt-4 pb-6 xs:pt-6')}>
      <PageTop />
    </header>

    {/* Edge to edge on a phone, and from md as wide as the column, as the
        list has its photos */}
    <div className="md:px-10">
      {/* Not `preload`, whose <link> starts the photo at low priority behind
          the scripts; React preloads an eager image at its own priority */}
      <Image
        {...heroImageProps(details.car)}
        loading="eager"
        fetchPriority="high"
        className="w-full h-auto block md:rounded-lg"
      />
    </div>

    <CarDetails {...details} />
  </main>
)

export default CarView
