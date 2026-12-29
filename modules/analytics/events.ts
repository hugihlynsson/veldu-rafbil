import { z } from 'zod'

import { feedbackKinds, type FeedbackKind } from '@/modules/chat/feedback'
import { MAX_COMPARED } from '@/modules/detail/comparison'
import { photoKinds } from '@/modules/detail/photos'
import { filterKeys, type FilterKey } from '@/modules/list/filters'
import { sortings, type Sorting } from '@/modules/list/sorting'
import {
  devices,
  MAX_BATCH,
  MAX_DURATION_MS,
  pageKinds,
  SHARE_ID_PATTERN,
} from './visit'

// What a page reports of how it is used, read on the server. The browser only
// imports the types, so zod stays off the list's first load.

const slug = z.string().min(1).max(100)
const pageKind = z.enum(pageKinds)
const conversationId = z.uuid().optional()
const milliseconds = z.int().min(0).max(MAX_DURATION_MS)
const shareId = z.string().regex(SHARE_ID_PATTERN)

// Every event says where it happened and how long it waited to be sent, which
// the server turns into when it happened, as a phone's clock can be anything
const envelope = {
  page: z.strictObject({
    kind: pageKind,
    slugs: z.array(slug).max(MAX_COMPARED),
  }),
  ageMs: z.int().min(0).max(3_600_000),
}

const event = <Name extends string, Shape extends Record<string, z.ZodType>>(
  name: Name,
  shape: Shape,
) => z.strictObject({ name: z.literal(name), ...envelope, ...shape })

const filterKey = z.enum(filterKeys as [FilterKey, ...FilterKey[]])

// The filters as the list applies them, each as its field would read. A list
// rather than an object, as Axiom makes a column of every key, and a query
// naming a filter not yet used fails. Room for every make chosen in the
// sheet, which joined runs past 200.
const filterList = z
  .array(z.strictObject({ key: filterKey, value: z.string().max(600) }))
  .max(filterKeys.length)
const carCount = z.int().min(0).max(10_000)

/**
 * Every event a page sends. A field added to one is added here first, and the
 * compile asks every call site for it; one this does not know is dropped by
 * the route, which keeps the rest of its batch.
 */
export const productEventSchema = z.discriminatedUnion('name', [
  // A path, not a query: a sort or a filter is a view of the one page.
  // `from` is the page before it in the same tab, absent on arrival. `sheet`
  // is a car opened over the list on a desktop, rather than as its page.
  // `shareId` is the share whose link it was opened from, which the query
  // leaves out.
  event('page_viewed', {
    viewId: z.string().min(1).max(40),
    from: pageKind.optional(),
    query: z.string().max(300),
    referrer: z.string().max(253).optional(),
    shareId: shareId.optional(),
    sheet: z.literal(true).optional(),
  }),
  // Sent each time the tab is hidden as well as when the page is left, the
  // totals growing, as a phone may never say it was left: read the largest
  event('page_left', {
    viewId: z.string().min(1).max(40),
    engagedMs: milliseconds,
    maxScroll: z.int().min(0).max(100),
  }),
  event('sorting_changed', {
    sorting: z.enum(sortings as [Sorting, ...Sorting[]]),
    direction: z.enum(['asc', 'desc']),
  }),
  event('view_changed', { view: z.enum(['list', 'grid']) }),
  // The filters and the cars they leave. `chat` is an answer's button to the
  // list, which list_opened tells more of.
  event('filters_changed', {
    source: z.enum([
      'modal',
      'chip',
      'cleared',
      'suggestion',
      'make-row',
      'make-sheet',
      'chat',
    ]),
    filters: filterList,
    count: carCount,
  }),
  // Its place in the list as it was sorted and filtered, from 0
  event('car_opened', { car: slug, position: z.int().min(0).max(10_000) }),
  // From the sheet to the car's own page
  event('car_sheet_expanded', { car: slug }),
  // The similar cars on a car's page, in view for a second. Once a view of the
  // page, and `cars` the ones offered, so the page opened next says whether
  // one of them was taken up.
  event('similar_seen', {
    car: slug,
    cars: z.array(slug).min(1).max(10),
    sheet: z.literal(true).optional(),
  }),
  // Another of a car's photos than the one it opens on, or back to that one:
  // each once a view of the car, by a swipe, a button or a key
  event('car_photo_shown', {
    car: slug,
    photo: z.enum(photoKinds),
    method: z.enum(['swipe', 'button', 'key']),
    sheet: z.literal(true).optional(),
  }),
  // To the car beside it in the list, `car` being the one stepped to
  event('car_sheet_stepped', {
    car: slug,
    direction: z.enum(['previous', 'next']),
    method: z.enum(['key', 'button']),
  }),
  // `source` is absent from pages older than it: a card's button, the tray's
  // cross, or a car the tray suggested beside the one in it
  event('compare_toggled', {
    car: slug,
    added: z.boolean(),
    count: z.int().min(0).max(MAX_COMPARED),
    source: z.enum(['card', 'tray', 'suggestion']).optional(),
  }),
  event('comparison_opened', {
    cars: z.array(slug).min(1).max(MAX_COMPARED),
    source: z.enum(['tray', 'chat']),
    conversationId,
  }),
  event('compare_more', { cars: z.array(slug).min(1).max(MAX_COMPARED) }),
  // A car the comparison page suggested, added to it: `cars` before it was,
  // `position` its place among those suggested
  event('comparison_extended', {
    cars: z
      .array(slug)
      .min(1)
      .max(MAX_COMPARED - 1),
    car: slug,
    position: z.int().min(0).max(10),
  }),
  // `written` when one was already there, which shows at once. `waitMs` is
  // until the verdict was kept, `firstTextMs` until its first words showed.
  event('verdict_shown', {
    written: z.boolean(),
    waitMs: milliseconds,
    firstTextMs: milliseconds.optional(),
  }),
  // With `firstTextMs` when it failed after its words had begun to show
  event('verdict_failed', {
    waitMs: milliseconds,
    firstTextMs: milliseconds.optional(),
  }),
  // `source` only on a link the advisor gave, not on the car's own price
  event('seller_clicked', { car: slug, source: z.enum(['chat']).optional() }),
  event('ev_database_clicked', { car: slug }),
  // Its id is in the link, and on each page_viewed the link opens. Sent once
  // the sheet closes, as opening it is not sharing: `cancelled` is a sheet
  // dismissed, `prompted` the link shown to copy by hand. `cars` are the ones
  // the link is about, which the page it was shared from may not be.
  event('shared', {
    shareId,
    target: pageKind,
    cars: z.array(slug).max(MAX_COMPARED),
    method: z.enum(['sheet', 'copy']),
    outcome: z.enum(['sent', 'cancelled', 'failed', 'copied', 'prompted']),
  }),
  event('chat_bar_focused', {}),
  event('chat_opened', {}),
  // The route logs the question itself, under the same conversation
  event('chat_question_sent', { conversationId }),
  event('chat_car_picked', { car: slug, conversationId }),
  // An answer's button to the list, with the filters it opens and the cars
  // they leave. `from` is where the chat was: over the list, over a car in
  // the sheet, or on any other page, which the envelope names.
  event('list_opened', {
    filters: filterList,
    count: carCount,
    from: z.enum(['list', 'sheet', 'page']),
    conversationId,
  }),
  // From the card the advisor drafted. The words and the address go only in
  // the email: `edited` is whether the draft was changed before it went.
  event('feedback_sent', {
    kind: z.enum(
      Object.keys(feedbackKinds) as [FeedbackKind, ...FeedbackKind[]],
    ),
    edited: z.boolean(),
    hasEmail: z.boolean(),
    conversationId,
  }),
  // Joined by requestId to the route's filter_suggestions event, and to the
  // filter_suggestion_outcome that follows a tap
  event('suggestions_shown', {
    requestId: z.uuid().optional(),
    count: z.int().min(1).max(20),
  }),
])

export type ProductEvent = z.output<typeof productEventSchema>
export type EventName = ProductEvent['name']

type WithoutEnvelope<Event> = Event extends unknown
  ? Omit<Event, keyof typeof envelope>
  : never

/** An event as a call site tracks it, before the page and its age are added */
export type TrackedEvent = WithoutEnvelope<z.input<typeof productEventSchema>>

const batchSchema = z.strictObject({
  sessionId: z.uuid(),
  device: z.enum(devices),
  events: z.array(z.unknown()).min(1).max(MAX_BATCH),
})

export type Batch = Omit<z.output<typeof batchSchema>, 'events'> & {
  events: ProductEvent[]
  /** The events in it this did not know, which only a count of says much */
  dropped: number
}

/**
 * The events in a request that read as events. A page left open across a
 * deploy can send one this no longer knows, which costs only that one.
 */
export const readBatch = (body: unknown): Batch | undefined => {
  const parsed = batchSchema.safeParse(body)
  if (!parsed.success) return undefined
  const events = parsed.data.events.flatMap((candidate) => {
    const read = productEventSchema.safeParse(candidate)
    return read.success ? [read.data] : []
  })
  const dropped = parsed.data.events.length - events.length
  return events.length > 0 ? { ...parsed.data, events, dropped } : undefined
}

/** What the route knows of a batch that the browser does not say */
export interface Receipt {
  receivedAt: number
  /** Vercel's two-letter guess from the address */
  country: string | undefined
  environment: string
  commit: string | undefined
}

/**
 * One row an event, flat, so each field is a column of its own in Axiom. Any
 * that were dropped are counted in a row of their own, `events_dropped`, so
 * a deploy that breaks an event shows up as more than a quiet gap.
 */
export const eventRows = (
  { sessionId, device, events, dropped }: Batch,
  { receivedAt, country, environment, commit }: Receipt,
) => {
  const about = { sessionId, device, country, environment, commit }
  const rows: object[] = events.map(({ ageMs, page, ...rest }) => ({
    _time: new Date(receivedAt - ageMs).toISOString(),
    ...rest,
    page: page.kind,
    pageSlugs: page.slugs,
    ...about,
  }))
  if (dropped > 0) {
    rows.push({
      _time: new Date(receivedAt).toISOString(),
      name: 'events_dropped',
      count: dropped,
      ...about,
    })
  }
  return rows
}
