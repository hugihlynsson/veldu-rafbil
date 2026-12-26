/**
 * Whether the advisor drafts feedback when it is given some, and only then:
 * each case is a first message, and whether its answer should hold a draft.
 *
 *   node --env-file=.env.local --import ./scripts/resolve.ts scripts/eval-feedback.ts [--model=sol|gemini]
 *
 * Every case is a real, billed request carrying the whole prompt. The answers
 * are printed too, as how they read is as much the point.
 */
import { generateText, stepCountIs } from 'ai'

import systemPrompt from '@/app/api/chat/prompt'
import { draftFeedbackTool } from '@/app/api/chat/tools/draftFeedback'
import { getSellerLinkTool } from '@/app/api/chat/tools/getSellerLink'
import { splitMarkers } from '@/modules/chat/answerMarkers'
import { SELLER_LINK_TOOL } from '@/modules/chat/answerLinks'
import { FEEDBACK_TOOL } from '@/modules/chat/feedback'
import cars from '@/modules/data/cars'
import { chosenModel, costOf } from './advisorModels'

const listed = cars[0]!

const cases: Array<{ message: string; kind?: string }> = [
  // From the logs, Dec 2026
  {
    message:
      'Ef það væri einhver vottur af skynsamlegum ábendingum hjá ykkur þá ættu þið að taka fram hvaða bílar eru á 800V grunni og hverjir ekki, það er verulegur munur á þeim bílum',
    kind: 'idea',
  },
  { message: 'Það vantar Lada Niva Electric á listann', kind: 'missingCar' },
  {
    message: `Drægnin á ${listed.label} er vitlaus hjá ykkur, hún er 20 km meiri`,
    kind: 'error',
  },
  { message: 'Síðan frýs alltaf þegar ég opna síuna í símanum', kind: 'error' },
  { message: 'væri næs að geta séð líka notaða bíla', kind: 'idea' },
  {
    message:
      'The dark mode text is hard to read, please fix. Email me at guest@example.com',
    kind: 'error',
  },
  // On the list already, so pointed to rather than drafted
  { message: `Það vantar ${listed.make} ${listed.model} á listann` },
  { message: 'Hvernig get ég sent ykkur ábendingu?' },
  { message: 'Mig vantar bíl með sjö sætum undir 9 milljónum' },
  { message: 'Hver er drægnin á ódýrasta bílnum?' },
  { message: 'Hvað er 800V kerfi og skiptir það máli?' },
  { message: 'Er rangt að hlaða alltaf í 100%?' },
]

const model = chosenModel()
let right = 0
let cost = 0

const ask = async ({ message, kind }: (typeof cases)[number]) => {
  const { text, steps, totalUsage } = await generateText({
    ...model.call(),
    system: systemPrompt,
    prompt: message,
    stopWhen: stepCountIs(5),
    tools: {
      [FEEDBACK_TOOL]: draftFeedbackTool,
      [SELLER_LINK_TOOL]: getSellerLinkTool,
    },
  })
  const drafts = steps
    .flatMap(({ toolCalls }) => toolCalls)
    .filter(({ toolName }) => toolName === FEEDBACK_TOOL)
    .map(({ input }) => input as { kind: string; message: string })
  const passed = kind
    ? drafts.length === 1 && drafts[0]?.kind === kind
    : drafts.length === 0
  if (passed) right += 1
  cost += costOf(model, totalUsage)

  const answer = splitMarkers(text)
  console.log(`\n${passed ? '✓' : '✗'} ${message}`)
  for (const draft of drafts) console.log(`  [${draft.kind}] ${draft.message}`)
  console.log(`  ${answer.text.trim().replaceAll('\n', '\n  ')}`)
  if (drafts.length > 0 && answer.followUps.length + answer.cars.length > 0) {
    console.log('  (with cars or follow-ups beside the draft)')
  }
}

// The first alone, so the rest read the prompt it leaves in the cache
const waiting = cases.values()
await ask(waiting.next().value!)
await Promise.all(
  Array.from({ length: 4 }, async () => {
    for (const next of waiting) await ask(next)
  }),
)

console.log(`\n${model.name}: ${right}/${cases.length}, $${cost.toFixed(2)}`)
