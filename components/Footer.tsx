import type { FunctionComponent } from 'react'

import { CONTACT_EMAIL } from '@/modules/contact'
import { realRangeHighFactor, realRangeLowFactor } from '@/modules/data/globals'
import { latestNews } from '@/modules/news/feed'
import LatestNews from '@/components/list/LatestNews'
import FooterLogo from './FooterLogo'
import TextLink from './TextLink'

// Rendered on the server only, by each page, so the change log it reads the
// latest update from never reaches the browser
const realRangeText = `${Math.round(realRangeLowFactor * 100)}–${Math.round(realRangeHighFactor * 100)}%`

const Footer: FunctionComponent<{}> = () => (
  // Clear of the bar at the foot of the page, and of the pills the compare
  // tray raises over it
  <footer className="bg-haze pt-8 pb-34 xs:pt-14 in-[body:has([data-compare-suggestions])]:pb-62">
    <div className="mx-auto max-w-column px-(--gutter) md:max-w-page md:px-10 lg:flex lg:flex-wrap lg:items-center lg:justify-between lg:gap-10">
      <div className="text-sm leading-5.5 text-pretty text-stone lg:grow lg:basis-lead">
        <FooterLogo />
        <p className="m-0">
          Veldu Rafbíl er smíðuð af{' '}
          <TextLink href="https://hugihlynsson.com">Huga Hlynssyni</TextLink> og
          er geymd á{' '}
          <TextLink href="https://github.com/hugihlynsson/veldu-rafbil">
            GitHub
          </TextLink>
          .
        </p>
        <p className="m-0">
          Ef þú ert með ábendingu eða fyrirspurn geturðu skrifað hana í spjallið
          á forsíðunni eða sent póst á{' '}
          <TextLink href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</TextLink>.
        </p>
        <p className="m-0 mt-4">
          Drægni er samkvæmt{' '}
          <TextLink href="http://wltpfacts.eu/">WLTP</TextLink> mælingum
          framleiðenda. Raundrægni á Íslandi er oftast {realRangeText} af henni,
          eftir veðri og aksturslagi.
        </p>
      </div>

      {latestNews && (
        <LatestNews latest={latestNews} className="mt-8 lg:mt-0" />
      )}
    </div>
  </footer>
)

export default Footer
