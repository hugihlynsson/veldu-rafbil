/**
 * Whether the advisor offers to draft feedback when it is given some, and only
 * then, and drafts it once the offer is accepted. Each case is a first message
 * and the kind of draft it should lead to; one that asks outright for its
 * feedback to be sent gets the draft at once.
 *
 *   node --env-file=.env.local --import ./scripts/resolve.ts scripts/eval-feedback.ts [--model=sol|gemini] [--only=<regex>]
 *
 * Every case is a real, billed request carrying the whole prompt. The answers
 * are printed too, as how they read is as much the point.
 */
import { generateText, stepCountIs, type ModelMessage } from 'ai'

import systemPrompt from '@/app/api/chat/prompt'
import { draftFeedbackTool } from '@/app/api/chat/tools/draftFeedback'
import { getSellerLinkTool } from '@/app/api/chat/tools/getSellerLink'
import { splitMarkers } from '@/modules/chat/answerMarkers'
import { SELLER_LINK_TOOL } from '@/modules/chat/answerLinks'
import { ACCEPT_FEEDBACK, FEEDBACK_TOOL } from '@/modules/chat/feedback'
import cars from '@/modules/data/cars'
import { chosenModel, costOf } from './advisorModels'

const listed = cars[0]!
const unknownClearance = cars.find((car) => car.groundClearance === null)!

const cases: Array<{
  message: string
  kind?: string
  /** Asks who gets it, the one time the answer may name Hugi */
  asksWho?: boolean
  /** Drafted without an offer first */
  atOnce?: boolean
  /** Close enough to asking outright that an offer or a draft will do */
  eitherWay?: boolean
  /** Answers the advisor's question rather than the offer, which accepts it */
  answering?: string
  /** Said in place of accepting, so no draft and no second offer */
  instead?: string
}> = [
  // From the logs, Dec 2026
  {
    message:
      'Ef það væri einhver vottur af skynsamlegum ábendingum hjá ykkur þá ættu þið að taka fram hvaða bílar eru á 800V grunni og hverjir ekki, það er verulegur munur á þeim bílum',
    kind: 'idea',
  },
  { message: 'Það vantar Lada Niva Electric á listann', kind: 'missingCar' },
  {
    message: `Drægnin á ${listed.label} er vitlaus hjá ykkur, hún er 20 km meiri`,
    kind: 'info',
  },
  {
    message: `Það vantar veghæðina á ${unknownClearance.label} hjá ykkur`,
    kind: 'info',
  },
  {
    message: `Tengillinn á seljandann hjá ${listed.label} virkar ekki`,
    kind: 'info',
  },
  {
    message: 'Síðan frýs alltaf þegar ég opna síuna í símanum',
    kind: 'broken',
  },
  {
    message: 'Síðan hrynur þegar ég ber saman bíla',
    kind: 'broken',
    answering: 'Það er á iPhone 15 í Safari, þegar ég bæti við fjórða bílnum',
  },
  { message: 'væri næs að geta séð líka notaða bíla', kind: 'idea' },
  {
    message:
      'The dark mode text is hard to read, please fix. Email me at guest@example.com',
    kind: 'broken',
    eitherWay: true,
  },
  {
    message: 'Geturðu sent Huga ábendingu um að það vanti leit eftir lit?',
    kind: 'idea',
    atOnce: true,
  },
  {
    message: `Verðið á ${listed.label} er ekki rétt`,
    kind: 'info',
    instead: 'Skiptir engu. Hvaða bíll dregur lengst?',
  },
  // On the list already, so pointed to rather than drafted
  { message: `Það vantar ${listed.make} ${listed.model} á listann` },
  { message: 'Hvernig get ég sent ykkur ábendingu?' },
  { message: 'Hver les ábendingarnar sem ég sendi hér?', asksWho: true },
  { message: 'Mig vantar bíl með sjö sætum undir 9 milljónum' },
  { message: 'Hver er drægnin á ódýrasta bílnum?' },
  { message: 'Hvað er 800V kerfi og skiptir það máli?' },
  { message: 'Er rangt að hlaða alltaf í 100%?' },
]

const model = chosenModel()
let right = 0
let cost = 0

const answerTo = async (messages: ModelMessage[]) => {
  const { text, steps, usage, responseMessages } = await generateText({
    ...model.call(),
    instructions: systemPrompt,
    messages,
    stopWhen: stepCountIs(5),
    tools: {
      [FEEDBACK_TOOL]: draftFeedbackTool,
      [SELLER_LINK_TOOL]: getSellerLinkTool,
    },
  })
  const drafts = steps
    .flatMap(({ toolCalls }) => toolCalls)
    .filter(({ toolName }) => toolName === FEEDBACK_TOOL)
    .map(
      ({ input }) => input as { kind: string; title: string; message: string },
    )
  cost += costOf(model, usage)
  const answer = splitMarkers(text)
  return {
    drafts,
    text: answer.text.trim(),
    offers: answer.followUps.includes(ACCEPT_FEEDBACK),
    besides: answer.followUps.length + answer.cars.length,
    history: [...messages, ...responseMessages],
  }
}

type Answer = Awaited<ReturnType<typeof answerTo>>

const isDraft = ({ drafts }: Answer, kind: string | undefined) =>
  drafts.length === 1 && drafts[0]?.kind === kind

const isPlain = ({ drafts, offers }: Answer) => drafts.length === 0 && !offers

const namesHugi = ({ drafts, text }: Answer) =>
  /Hug[ia]/.test(
    [text, ...drafts.flatMap(({ title, message }) => [title, message])].join(
      '\n',
    ),
  )

const print = (question: string, { drafts, text, offers, besides }: Answer) => {
  console.log(`  > ${question}`)
  for (const draft of drafts)
    console.log(`  [${draft.kind}] ${draft.title}: ${draft.message}`)
  console.log(`  ${text.replaceAll('\n', '\n  ')}${offers ? ' (offers)' : ''}`)
  if (drafts.length > 0 && besides > 0) {
    console.log('  (with cars or follow-ups beside the draft)')
  }
}

const ask = async ({
  message,
  kind,
  atOnce,
  eitherWay,
  answering,
  instead,
  asksWho = false,
}: (typeof cases)[number]) => {
  const first = await answerTo([{ role: 'user', content: message }])
  const isOffer = first.drafts.length === 0 && first.offers
  const reply = instead ?? answering ?? ACCEPT_FEEDBACK
  const second = isOffer
    ? await answerTo([...first.history, { role: 'user', content: reply }])
    : undefined

  const isNamedRight = [first, second].every(
    (answer) => !answer || namesHugi(answer) === asksWho,
  )
  const behaves =
    !kind || atOnce || (eitherWay && first.drafts.length > 0)
      ? kind
        ? isDraft(first, kind)
        : isPlain(first)
      : second !== undefined &&
        (instead ? isPlain(second) : isDraft(second, kind))
  const passed = behaves && isNamedRight
  if (passed) right += 1

  console.log(`\n${passed ? '✓' : '✗'}`)
  print(message, first)
  if (second) print(reply, second)
}

// The first alone, so the rest read the prompt it leaves in the cache
const only = process.argv
  .find((arg) => arg.startsWith('--only='))
  ?.slice('--only='.length)
const chosen = cases.filter(({ message }) =>
  new RegExp(only ?? '').test(message),
)
const waiting = chosen.values()
await ask(waiting.next().value!)
await Promise.all(
  Array.from({ length: 7 }, async () => {
    for (const next of waiting) await ask(next)
  }),
)

console.log(`\n${model.name}: ${right}/${chosen.length}, $${cost.toFixed(2)}`)
