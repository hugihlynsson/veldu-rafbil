import { tool } from 'ai'
import { z } from 'zod'

import {
  feedbackKinds,
  MAX_FEEDBACK_LENGTH,
  MAX_FEEDBACK_TITLE_LENGTH,
  type FeedbackKind,
} from '@/modules/chat/feedback'

/**
 * Only puts a draft on screen: the visitor sends it from the card, straight to
 * /api/abending, so a model talked into anything still sends nothing. It
 * answers at once rather than wait for that, as a call left without a result
 * would have the next question refused.
 */
export const draftFeedbackTool = tool({
  description:
    'Show the visitor a draft of their feedback about the Veldu Rafbíl website, on a card where they can edit it, add their email address and send it to the person who runs the site. It sends nothing. Call it only once they want to report it: they accepted your offer of a draft, answered what you asked about it, or asked for it to be sent. Call it at most once in an answer, with everything they brought up in the one draft.',
  inputSchema: z.object({
    kind: z
      .enum(Object.keys(feedbackKinds) as [FeedbackKind, ...FeedbackKind[]])
      .describe(
        'missingCar: a car sold new in Iceland is not on the list. info: something about a listed car is wrong, out of date or missing, such as its price, a figure, its photo or the link to its seller. broken: the site itself does not work or is hard to use. idea: something the site could do, or a detail it shows for no car yet. other: anything else.',
      ),
    title: z
      .string()
      .min(1)
      .max(MAX_FEEDBACK_TITLE_LENGTH)
      .describe(
        'What the feedback is about in two to six words, as the subject of an email, in the language of the feedback: „Veghæð á Leapmotor T03“, „Sían frýs í símanum“. Name the thing rather than say that it is feedback or wrong, with no full stop.',
      ),
    message: z
      .string()
      .min(1)
      .max(MAX_FEEDBACK_LENGTH)
      .describe(
        "The feedback in the visitor's own voice and language, as close to their words as reads well. Name the car it is about in full. Add nothing they did not say, and leave out any email address or phone number.",
      ),
  }),
  execute: async () => ({
    shown:
      'The draft is on a card under your answer. Nothing is sent until the visitor presses Senda, and you are not told whether they do.',
  }),
})
