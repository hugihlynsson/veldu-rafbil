// Read by the card in the browser as well as the route, so without zod

import type { ChatMessage } from './message'

/** The advisor's tool that puts a feedback draft in front of the visitor */
export const FEEDBACK_TOOL = 'draftFeedback'

/**
 * The follow-up that takes the advisor up on its offer of a draft, so saying
 * yes is a tap like any other question
 */
export const ACCEPT_FEEDBACK = 'Já, gerðu drög að ábendingu'

/** Where the card sends what the visitor has read over */
export const FEEDBACK_ENDPOINT = '/api/abending'

/**
 * What feedback is about, in the order the card offers it. `info` is put right
 * in the car data and `broken` in the code.
 */
export const feedbackKinds = {
  missingCar: 'Bíl vantar',
  info: 'Upplýsingum ábótavant',
  broken: 'Eitthvað virkar ekki',
  idea: 'Hugmynd',
  other: 'Annað',
} as const

export type FeedbackKind = keyof typeof feedbackKinds

export const isFeedbackKind = (kind: unknown): kind is FeedbackKind =>
  typeof kind === 'string' && Object.hasOwn(feedbackKinds, kind)

export const MAX_FEEDBACK_TITLE_LENGTH = 100
export const MAX_FEEDBACK_LENGTH = 2_000
export const MAX_FEEDBACK_PAGE_LENGTH = 1_000

/** The page it is sent from, without a query too long for the route to take */
export const feedbackPage = (pathname: string, search: string): string =>
  pathname.length + search.length > MAX_FEEDBACK_PAGE_LENGTH
    ? pathname
    : pathname + search

export interface FeedbackDraft {
  /** The tool call's id, which tells one draft from the next */
  id: string
  kind: FeedbackKind
  /** What it is about in a few words. A chat stored before there was one has none */
  title?: string
  message: string
}

/** The email's subject, from the site or from the visitor's own mail app */
export const feedbackSubject = ({
  kind,
  title,
}: Pick<FeedbackDraft, 'kind' | 'title'>): string =>
  `Ábending: ${title?.replace(/\s+/g, ' ').trim() || feedbackKinds[kind]}`

// Left out rather than have the route refuse the feedback for its title
const readTitle = (title: unknown): string | undefined =>
  typeof title === 'string' &&
  title.trim() &&
  title.length <= MAX_FEEDBACK_TITLE_LENGTH
    ? title.trim()
    : undefined

/**
 * The draft an answer holds, once it is whole. The last, should the model
 * write more than one. Read from what the browser stored, so not trusted to
 * be in shape.
 */
export const feedbackDraft = (
  message: ChatMessage,
): FeedbackDraft | undefined => {
  if (message.role !== 'assistant') return undefined
  return message.parts.reduce<FeedbackDraft | undefined>((found, part) => {
    if (
      part.type !== `tool-${FEEDBACK_TOOL}` ||
      !('state' in part) ||
      part.state !== 'output-available' ||
      !('toolCallId' in part)
    ) {
      return found
    }
    const input = part.input as Partial<FeedbackDraft> | null | undefined
    return isFeedbackKind(input?.kind) && typeof input.message === 'string'
      ? {
          id: part.toolCallId,
          kind: input.kind,
          title: readTitle(input.title),
          message: input.message,
        }
      : found
  }, undefined)
}

/**
 * The newest draft in the conversation, which stands open. An older one may
 * have been redrafted in it or be about something else, so it is folded away.
 */
export const openDraftId = (
  messages: ReadonlyArray<ChatMessage>,
): string | undefined =>
  messages.reduce<string | undefined>(
    (newest, message) => feedbackDraft(message)?.id ?? newest,
    undefined,
  )
