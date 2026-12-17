/**
 * Asks the advisor real questions the way the route does, tools and the page's
 * note included, and writes each answer with what it cost and how long it
 * took, to read beside what production answered with another model.
 *
 *   node --env-file=.env.local --import ./scripts/resolve.ts scripts/eval-advisor-models.ts <questions.json> [--model=sol|terra|gemini] [--out=answers.json]
 *
 * The questions are a JSON array of { question, carPage? }, carPage being the
 * slug of the car whose page it was asked on. First questions of production
 * conversations are in Axiom's veldu-rafbil-assistant dataset, with the answer
 * and usage the model of the day gave them. Each is a real, billed request of
 * some 20-40 thousand input tokens, more where it reads a car's details: the
 * first call of a run pays for the whole prompt, the rest mostly hit the cache.
 */
import { readFile, writeFile } from 'node:fs/promises'

import { streamChat, type ChatFinish } from '@/app/api/chat/chat'
import { splitMarkers } from '@/modules/chat/answerMarkers'
import { chosenModel, costOf } from './advisorModels'

interface Question {
  question: string
  carPage?: string
}

const model = chosenModel()
const path = process.argv[2]
if (!path || path.startsWith('--')) {
  throw new Error('Name a JSON file of questions')
}
const out = process.argv.find((arg) => arg.startsWith('--out='))?.slice(6)

const ask = async ({ question, carPage }: Question) => {
  const startedAt = performance.now()
  let firstTextMs: number | undefined
  let finish: ChatFinish | undefined
  let error: unknown

  const response = await streamChat({
    ...model.call(),
    messages: [
      {
        id: 'question',
        role: 'user',
        parts: [{ type: 'text', text: question }],
        ...(carPage && { metadata: { about: [carPage] } }),
      },
    ],
    onFirstText: () => {
      firstTextMs = Math.round(performance.now() - startedAt)
    },
    onFinish: (finished) => {
      finish = finished
    },
    onError: (failed) => {
      error = failed
    },
  })
  await response.text()
  const durationMs = Math.round(performance.now() - startedAt)

  if (!finish) return { question, carPage, error: String(error) }
  const { text } = splitMarkers(finish.text)
  return {
    question,
    carPage,
    firstTextMs,
    durationMs,
    cost: costOf(model, finish.usage),
    inputTokens: finish.usage.inputTokens,
    cachedTokens: finish.usage.inputTokenDetails?.cacheReadTokens,
    outputTokens: finish.usage.outputTokens,
    reasoningTokens: finish.usage.outputTokenDetails?.reasoningTokens,
    toolCalls: finish.toolCalls,
    cars: finish.cars,
    list: finish.list,
    followUps: finish.followUps,
    text: text.trim(),
  }
}

type Answer = Awaited<ReturnType<typeof ask>>
type Answered = Exclude<Answer, { error: string }>

const median = (values: number[]) =>
  values.toSorted((a, b) => a - b)[Math.floor(values.length / 2)] ?? 0

const main = async () => {
  const questions: Question[] = JSON.parse(await readFile(path, 'utf8'))
  console.log(`${model.name}, ${questions.length} questions`)

  // One at a time, so the times are not each other's queue, and the first
  // call writes the prompt to the cache before the rest ask for it
  const answers: Answer[] = []
  for (const question of questions) {
    const answer = await ask(question)
    answers.push(answer)
    console.log(
      'error' in answer
        ? `✗ ${question.question}: ${answer.error}`
        : `${answer.firstTextMs} ms / ${answer.durationMs} ms, $${answer.cost.toFixed(4)}, ${answer.cachedTokens}/${answer.inputTokens} cached, ${answer.toolCalls.length} tools: ${question.question.slice(0, 60)}`,
    )
  }

  const done = answers.filter(
    (answer): answer is Answered => !('error' in answer),
  )
  const cost = done.reduce((sum, answer) => sum + answer.cost, 0)
  const firstTexts = done.flatMap(({ firstTextMs }) =>
    firstTextMs === undefined ? [] : [firstTextMs],
  )
  if (done.length > 0) {
    console.log(`\nfirst text  ${median(firstTexts)} ms median`)
    console.log(
      `done        ${median(done.map((a) => a.durationMs))} ms median`,
    )
    console.log(
      `cost        $${(cost / done.length).toFixed(4)} per answer, $${cost.toFixed(2)} in all`,
    )
  }
  console.log(`failed      ${answers.length - done.length}`)

  if (out) await writeFile(out, JSON.stringify(answers, null, 2))
}

await main()
