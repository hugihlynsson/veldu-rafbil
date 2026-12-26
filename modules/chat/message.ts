import { safeValidateUIMessages, type UIMessage } from 'ai'
import { z } from 'zod'

import { MAX_LIST_QUERY } from './answerMarkers'
import { feedbackDraft } from './feedback'
import { MAX_COMPARED } from '@/modules/detail/comparison'

// The most cars an answer tags. The route sends no more than this, as a
// stored answer over any bound here would have the next request refused.
export const MAX_TAGGED_CARS = 10

// Bounded because it comes back from the browser with every request. Optional
// as a whole, as most messages carry none: a question, or an answer with no
// follow-ups and no cars.
const chatMetadataSchema = z
  .object({
    followUps: z
      .array(z.string().trim().min(1).max(300))
      .min(1)
      .max(10)
      .optional(),
    // Car ids, which the browser looks up rather than trusts
    cars: z
      .array(z.string().min(1).max(100))
      .min(1)
      .max(MAX_TAGGED_CARS)
      .optional(),
    // The list's query for the group of cars an answer describes, read again
    // by chat/answerList as it is used
    list: z.string().min(1).max(MAX_LIST_QUERY).optional(),
    // On a question asked on a car's page or a comparison: the slugs of the
    // cars it is about, which the route looks up rather than trusts
    about: z
      .array(z.string().min(1).max(100))
      .min(1)
      .max(MAX_COMPARED)
      .optional(),
  })
  .optional()

export type ChatMessage = UIMessage<z.infer<typeof chatMetadataSchema>>

type Tools = NonNullable<
  Parameters<typeof safeValidateUIMessages<ChatMessage>>[0]['tools']
>

/** The messages, if every one of them is a chat message we could have sent */
export const validateChatMessages = async (
  messages: unknown,
  tools?: Tools,
): Promise<ChatMessage[] | null> => {
  const validated = await safeValidateUIMessages<ChatMessage>({
    messages,
    metadataSchema: chatMetadataSchema,
    tools,
  })
  return validated.success ? validated.data : null
}

/**
 * The text of a message. A message is a list of parts, only some of them text,
 * and everything here — the bubble, the mentioned cars, what is logged — wants
 * the same joined string out of it.
 */
export const getMessageText = (message: ChatMessage | undefined): string =>
  (message?.parts ?? [])
    .filter((part) => part.type === 'text')
    .map((part) => part.text)
    .join(' ')
    .trim()

/** The questions the assistant offered to go on with */
export const getFollowUps = (message: ChatMessage | undefined): string[] =>
  message?.role === 'assistant' ? (message.metadata?.followUps ?? []) : []

/** The conversation before its last question, and without what followed it */
export const withoutLastTurn = (messages: ChatMessage[]): ChatMessage[] => {
  const lastQuestion = messages.findLastIndex(({ role }) => role === 'user')
  return lastQuestion === -1 ? messages : messages.slice(0, lastQuestion)
}

/**
 * Whether the last question has no finished answer: none at all, one with
 * neither text nor a feedback draft, or text that stopped while it was still
 * arriving
 */
export const endsUnfinished = (messages: ChatMessage[]): boolean => {
  const last = messages.at(-1)
  if (!last) return false
  if (last.role === 'user') return true
  const text = last.parts.filter((part) => part.type === 'text')
  if (text.length === 0) return !feedbackDraft(last)
  return text.some((part) => part.state === 'streaming')
}

/**
 * A history as localStorage holds it, or none. Anything that fails to
 * validate reads as empty: sent back with the next question, it would be
 * refused, and the chat with it. A last turn left unfinished is dropped, so
 * the chat never opens on a failure.
 */
export const parseStoredMessages = async (
  stored: string,
): Promise<ChatMessage[]> => {
  let messages: unknown
  try {
    messages = JSON.parse(stored)
  } catch {
    return []
  }

  const validated = (await validateChatMessages(messages)) ?? []
  return endsUnfinished(validated) ? withoutLastTurn(validated) : validated
}

/**
 * The messages grouped by question: each turn starts at a user message and
 * runs up to the next. Anything before the first question is a turn of its
 * own.
 */
export const groupIntoTurns = (
  messages: ChatMessage[],
): Array<[ChatMessage, ...ChatMessage[]]> =>
  messages.reduce<Array<[ChatMessage, ...ChatMessage[]]>>((turns, message) => {
    const current = turns.at(-1)
    if (message.role === 'user' || !current) turns.push([message])
    else current.push(message)
    return turns
  }, [])

/** The same cars, in whatever order */
export const sameCarSet = (
  a: ReadonlyArray<string>,
  b: ReadonlyArray<string>,
) => a.toSorted().join('/') === b.toSorted().join('/')

// A comparison in another order is the same cars, and the same page to the chat
const sameCars = (a: string[] | undefined, b: string[] | undefined) =>
  sameCarSet(a ?? [], b ?? [])

/**
 * The questions that bring a car's page or a comparison into the
 * conversation, by id, with the cars it is about: the first asked on the
 * page, and the first after the page changes. Asked again on the same page,
 * it is the same one.
 */
export const pagesStarted = (
  messages: ChatMessage[],
): Map<string, string[]> => {
  const started = new Map<string, string[]>()
  let before: string[] | undefined

  for (const message of messages) {
    if (message.role !== 'user') continue
    const about = message.metadata?.about
    if (about && !sameCars(about, before)) {
      started.set(message.id, about)
    }
    before = about
  }

  return started
}

/**
 * Whether a question asked now, on a page about these cars, brings in a page
 * the conversation is not already on: the marker for it shows before it is
 * asked, so the reader knows the advisor can see it
 */
export const isNewPage = (
  messages: ChatMessage[],
  about: string[] | undefined,
): boolean =>
  about !== undefined &&
  !sameCars(
    messages.findLast(({ role }) => role === 'user')?.metadata?.about,
    about,
  )

/**
 * Whether the conversation's last question was asked somewhere else than
 * here: on the list, on another car's page or comparison, or on none when
 * this is one. Its follow-ups are about there, and read wrong here.
 */
export const askedElsewhere = (
  messages: ChatMessage[],
  about: string[] | undefined,
): boolean => {
  const last = messages.findLast(({ role }) => role === 'user')
  return last !== undefined && !sameCars(last.metadata?.about, about)
}
