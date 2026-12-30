import type { FunctionComponent } from 'react'
import clsx from 'clsx'
import Image from 'next/image'
import Link from 'next/link'

import CarFigures from '@/components/CarFigures'
import CarIcon from '@/components/CarIcon'
import PricePill from '@/components/PricePill'
import { photoZoom } from '@/components/photoZoom'
import { carWithSlug, type Car } from '@/modules/data/cars'
import { carPathOf } from '@/modules/detail/paths'
import addDecimalSeparators from '@/modules/copy/addDecimalSeparators'
import type { NewsDay, NewsItem } from '@/modules/news/news'
import { dayKinds } from '@/modules/news/news'
import { upTo2x } from '@/modules/photos/upTo2x'
import {
  itemText,
  kindLabel,
  notesPrice,
  priceNote,
} from '@/modules/news/newsCopy'

// Kinds told as a tile, by the car's photo and its figures now, under a
// heading that already says what is new about it
const tiled = (kind: NewsItem['kind']) => kind === 'added' || kind === 'revised'

const detailOf = (item: NewsItem, car: Car | undefined): string => {
  if (!tiled(item.kind)) return itemText(item, 'news')
  if (!car || car.deprecated)
    return itemText({ ...item, kind: 'removed' }, 'news')
  const grant = car.hasGrant ? ' með styrk' : ''
  const delivery = car.expectedDelivery
    ? ` · væntanlegur ${car.expectedDelivery.toLowerCase()}`
    : ''
  return `${addDecimalSeparators(car.priceWithGrant)} kr.${grant} · ${car.range} km${delivery}`
}

// Where a car's photo goes. A car that left the data before it kept its
// photo has none, so its frame holds a car drawn in the frame's own grey
const frame =
  'shrink-0 overflow-hidden flex items-center justify-center bg-cloud text-clay'

const carLink =
  'font-semibold text-tint no-underline after:absolute after:inset-0'

// What a photo resolves to, with its 8px overhang: a tile's from md, a
// feature's always. The section is the column on a phone, two tiles to it, the
// window less 80px from md, 720px beside the rail from lg and 944px once the
// rail is in the margin from xl
const phoneTile =
  '(max-width: 374px) calc(50vw - 22px), (max-width: 767px) calc(50vw - 30px)'
const tileSizes = {
  thirds: `${phoneTile}, (max-width: 1023px) calc(33.33vw - 35px), (max-width: 1399px) 232px, 307px`,
  halves: `${phoneTile}, (max-width: 1023px) calc(50vw - 44px), (max-width: 1399px) 356px, 468px`,
}
const featureSizes =
  '(max-width: 374px) calc(100vw - 24px), (max-width: 767px) calc(100vw - 40px), (max-width: 1023px) calc(50vw - 40px), (max-width: 1399px) 360px, 472px'

// A new car, or a new version of one, is a tile, its photo over its name: two
// to a line on a phone, three from md, where the photo reaches 4px past the
// text on either side. Two of a kind take half the line each, so neither
// leaves a gap
const Tile: FunctionComponent<{
  item: NewsItem
  sizes: keyof typeof tileSizes
}> = ({ item, sizes }) => {
  const car = carWithSlug(item.slug)

  return (
    <li
      className={clsx('relative flex flex-col gap-2 md:gap-3', car && 'group')}
    >
      <div
        className={clsx(
          frame,
          'aspect-[3/2] rounded-lg md:-mx-1 md:rounded-xl',
        )}
      >
        {!car && <CarIcon size={40} />}
        {car && (
          <Image
            alt=""
            src={`/images/${car.heroImageName}.jpg`}
            sizes={upTo2x(tileSizes[sizes])}
            width={470}
            height={313}
            className={clsx('w-full h-full object-cover', photoZoom)}
          />
        )}
      </div>
      <div className="min-w-0">
        <div className="text-sm leading-snug md:text-base">
          {car ? (
            <Link href={carPathOf(car)} className={carLink}>
              {car.make} <span className="font-normal">{car.model}</span>
            </Link>
          ) : (
            <span className="font-semibold">{item.label}</span>
          )}
          {car?.subModel && (
            <span className="font-medium text-xs text-stone md:text-sm">
              {' '}
              {car.subModel}
            </span>
          )}
        </div>
        {/* Too narrow on a phone to keep a figure whole, so the line wraps as
            a sentence does, with each dot held to the end of its line rather
            than starting the next */}
        <div className="mt-0.5 font-medium text-control text-stone md:text-sm">
          {detailOf(item, car).split(' · ').join('\u00a0· ')}
        </div>
      </div>
    </li>
  )
}

// A kind's one tile is set as a car is on the list instead: its photo over its
// name on a phone and beside it from md, then its price as a pill to the
// seller and the list's figures. A tile on its own would sit in a third of the
// line with the rest of it empty. As on the list, the photo, the name and the
// link under the figures open the car rather than the whole card, which would
// lie over the pill and the figures' titles
const Feature: FunctionComponent<{ item: NewsItem; car: Car }> = ({
  item,
  car,
}) => {
  const subTitle = [
    car.subModel,
    car.expectedDelivery && `Væntanlegur ${car.expectedDelivery.toLowerCase()}`,
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <li className="md:flex md:items-center md:gap-8">
      <Link
        href={carPathOf(car)}
        tabIndex={-1}
        aria-hidden
        className={clsx(
          frame,
          'group -mx-1 aspect-[3/2] rounded-xl md:mr-0 md:w-1/2 md:rounded-2xl',
        )}
      >
        <Image
          alt=""
          src={`/images/${car.heroImageName}.jpg`}
          sizes={upTo2x(featureSizes)}
          width={472}
          height={315}
          className={clsx('w-full h-full object-cover', photoZoom)}
        />
      </Link>
      <div className="mt-3 md:mt-0 md:flex-1 md:min-w-0">
        <div className="font-semibold text-2xl leading-tight text-balance">
          <Link
            href={carPathOf(car)}
            className="text-inherit no-underline decoration-2 underline-offset-4 hover:underline"
          >
            {car.make} <span className="font-normal">{car.model}</span>
          </Link>
        </div>
        {subTitle && (
          <div className="mt-1 font-medium text-base leading-snug text-balance text-stone">
            {subTitle}
          </div>
        )}
        {car.deprecated ? (
          <p className="mt-3 mb-0 font-medium text-sm text-pretty text-stone">
            {detailOf(item, car)}
          </p>
        ) : (
          <PricePill car={car} className="mt-3 -ml-0.5" />
        )}
        <CarFigures car={car} className="mt-4 mb-4 max-w-[360px] md:mt-6" />
        <Link
          href={carPathOf(car)}
          className="inline-block text-sm text-stone no-underline font-medium transition-colors duration-100 hover:underline hover:text-tint"
        >
          Nánar um bílinn →
        </Link>
      </div>
    </li>
  )
}

// Every other change is a row, its photo beside two lines, so a day of twenty
// new prices reads as one list rather than a wall of photos. From md the rows
// go two to a line with a larger photo, and three where the section has the
// page's whole width, in the type a tile has on a phone and a photo a step
// smaller to match. That last step asks the section rather than the window:
// the updates page gives a day less than the page while its date is beside it
const Row: FunctionComponent<{ item: NewsItem }> = ({ item }) => {
  const car = carWithSlug(item.slug)
  const parts = detailOf(item, car).split(' · ')

  return (
    // The fill reaches 8px past the photo on every side and rounds by the
    // photo's radius and those 8px, so the two corners run parallel. Text
    // taller than the photo pushes it out, to 4px past the text's box. A row
    // fills rather than zooming its photo, and only where there is a page
    // to go to
    <li
      className={clsx(
        'relative flex items-start gap-3 py-2.5 md:items-center md:gap-4 @wide:gap-3 md:[--photo-h:--spacing(16)] @wide:[--photo-h:--spacing(14)]',
        car &&
          'group md:isolate md:before:absolute md:before:-inset-x-2 md:before:inset-y-[min(50%_-_var(--photo-h)/2_-_8px,6px)] md:before:-z-10 md:before:rounded-[calc(var(--radius-lg)+8px)] md:before:bg-shade md:before:opacity-0 md:before:transition-opacity md:before:duration-200 md:hover:before:opacity-100',
      )}
    >
      <div
        className={clsx(
          frame,
          'w-18 h-12 rounded-sm md:w-24 md:h-(--photo-h) md:rounded-lg @wide:w-21',
        )}
      >
        {!car && <CarIcon size={24} />}
        {car && (
          <Image
            alt=""
            src={`/images/${car.heroImageName}.jpg`}
            // 72px on a phone, 96px from md, where its width is taken, and
            // 84px three to a line, so its 1x/2x pair is 128 and 256 throughout
            width={96}
            height={64}
            className="w-full h-full object-cover"
          />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-base leading-snug @wide:text-sm">
          {car ? (
            <Link href={carPathOf(car)} className={carLink}>
              {car.make} <span className="font-normal">{car.model}</span>
            </Link>
          ) : (
            <span className="font-semibold">{item.label}</span>
          )}
          {car?.subModel && (
            <span className="font-medium text-sm text-stone @wide:text-xs">
              {' '}
              {car.subModel}
            </span>
          )}
        </div>
        {/* The figures break at a dot on the narrowest phones rather than
            inside one */}
        <div className="mt-0.5 font-medium text-sm text-stone @wide:text-control">
          {parts.map((part, index) => (
            <span key={part}>
              {index > 0 && ' · '}
              <span className="inline-block">{part}</span>
            </span>
          ))}
        </div>
      </div>
    </li>
  )
}

// A car gone from the data has no photo, and a large empty frame says less
// than a small one, so it stays a tile
const featureOf = (items: ReadonlyArray<NewsItem>) => {
  const [item] = items
  const car = items.length === 1 && item && carWithSlug(item.slug)
  return item && car ? { item, car } : undefined
}

/**
 * What a day brought, a kind at a time: new cars first. From lg the headings
 * are told in the rail beside the day, so here they are only read out, and
 * the kinds are set apart by the space a heading would have opened
 */
const NewsDaySections: FunctionComponent<{
  day: NewsDay
  /** One under the day's own heading, which is the page's on its own page */
  heading: 'h2' | 'h3'
}> = ({ day, heading: Heading }) =>
  dayKinds.map((kind) => {
    const items = day.items[kind]
    const feature = tiled(kind) ? featureOf(items) : undefined
    const tiles = items.length === 2 ? 'halves' : 'thirds'

    return (
      items.length > 0 && (
        <section
          key={kind}
          className={clsx(
            '@container mt-6 md:mt-8 lg:mt-10 lg:first-of-type:mt-5',
            // Stacked on a phone, a feature's parts are as far apart as the
            // next heading would be, so its figures read as the next car's
            feature && 'max-md:[&+section]:mt-12',
          )}
        >
          <Heading className="m-0 text-sm font-semibold lg:sr-only">
            {kindLabel(kind, day.items[kind].length)}
            {notesPrice(kind) && (
              <span className="font-medium text-stone"> · {priceNote}</span>
            )}
          </Heading>
          <ul
            className={clsx(
              'mb-0 p-0 list-none',
              // A row's own padding is taken back off the list's ends from lg,
              // so the first photo of a day starts where a tile's would, on
              // the line the rail's first rule is drawn at
              !tiled(kind) &&
                'mt-1 md:mt-2 md:grid md:grid-cols-2 md:gap-x-8 lg:-my-2.5 @wide:grid-cols-3 @wide:gap-x-6',
              tiled(kind) && 'mt-3 lg:mt-0',
              tiled(kind) &&
                !feature &&
                'grid grid-cols-2 gap-x-3 gap-y-5 md:gap-x-6 md:gap-y-8',
              tiled(kind) &&
                !feature &&
                (tiles === 'halves' ? 'md:grid-cols-2' : 'md:grid-cols-3'),
            )}
          >
            {feature ? (
              <Feature item={feature.item} car={feature.car} />
            ) : (
              items.map((item) =>
                tiled(kind) ? (
                  <Tile key={item.slug} item={item} sizes={tiles} />
                ) : (
                  <Row key={`${item.slug}-${item.kind}`} item={item} />
                ),
              )
            )}
          </ul>
        </section>
      )
    )
  })

export default NewsDaySections
