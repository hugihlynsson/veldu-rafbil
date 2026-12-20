import { describe, expect, it } from 'vitest'

import cars from '@/modules/data/cars'
import { answerActivity, CAR_DETAILS_TOOL } from './activity'
import { SELLER_LINK_TOOL } from './answerLinks'
import { carRef } from './cars'
import type { ChatMessage } from './message'

const question: ChatMessage = {
  id: 'q1',
  role: 'user',
  parts: [{ type: 'text', text: 'Hvað er skottið stórt?' }],
}

type State = 'input-streaming' | 'input-available' | 'output-available'

const call = (tool: string, car: string, state: State, n = 0) =>
  ({
    type: `tool-${tool}`,
    toolCallId: `call-${car}-${n}`,
    state,
    input: { car },
    ...(state === 'output-available' && { output: {} }),
  }) as ChatMessage['parts'][number]

const answer = (...parts: ChatMessage['parts']): ChatMessage => ({
  id: 'a1',
  role: 'assistant',
  parts: [{ type: 'step-start' }, ...parts],
})

// Two cars of different models, and another trim of the first, from the data
// itself so the test outlives any one car
const models = cars.filter(
  (car, index) => cars.findIndex(({ model }) => model === car.model) === index,
)
const first = models[0]!
const second = models[1]!
const firstTrim = cars.find(
  (car) => car.model === first.model && car.id !== first.id,
)
const nameOf = (car: typeof first) => `${car.make} ${car.model}`

describe('answerActivity', () => {
  it('names the car whose details are being read', () => {
    const messages = [
      question,
      answer(call(CAR_DETAILS_TOOL, carRef(first), 'input-available')),
    ]
    expect(answerActivity(messages, 'streaming')).toBe(
      `Fletti upp ${nameOf(first)}`,
    )
  })

  it('reads the ref as the tool does, in any case', () => {
    const messages = [
      question,
      answer(
        call(CAR_DETAILS_TOOL, carRef(first).toUpperCase(), 'input-available'),
      ),
    ]
    expect(answerActivity(messages, 'streaming')).toBe(
      `Fletti upp ${nameOf(first)}`,
    )
  })

  it('names two cars read at once, and counts more', () => {
    const two = answer(
      call(CAR_DETAILS_TOOL, carRef(first), 'input-available'),
      call(CAR_DETAILS_TOOL, carRef(second), 'input-available'),
    )
    expect(answerActivity([question, two], 'streaming')).toBe(
      `Fletti upp ${nameOf(first)} og ${nameOf(second)}`,
    )

    const three = answer(
      ...two.parts,
      call(CAR_DETAILS_TOOL, 'no-such-car', 'input-available'),
    )
    expect(answerActivity([question, three], 'streaming')).toBe(
      'Fletti upp 3 bílum',
    )
  })

  it('agrees with the count of cars', () => {
    const many = answer(
      ...Array.from({ length: 21 }, (_, n) =>
        call(CAR_DETAILS_TOOL, `car-${n}`, 'input-available', n),
      ),
    )
    expect(answerActivity([question, many], 'streaming')).toBe(
      'Fletti upp 21 bíl',
    )
  })

  it('names a model once for several of its trims', () => {
    expect(firstTrim).toBeDefined()
    const messages = [
      question,
      answer(
        call(CAR_DETAILS_TOOL, carRef(first), 'input-available'),
        call(CAR_DETAILS_TOOL, carRef(firstTrim!), 'input-available'),
      ),
    ]
    expect(answerActivity(messages, 'streaming')).toBe(
      `Fletti upp ${nameOf(first)}`,
    )
  })

  it('names no car it does not know', () => {
    const messages = [
      question,
      answer(call(CAR_DETAILS_TOOL, 'no-such-car', 'input-available')),
    ]
    expect(answerActivity(messages, 'streaming')).toBe('Fletti upp bíl')
  })

  it('waits for a call to finish writing its input', () => {
    const messages = [
      question,
      answer(
        call(CAR_DETAILS_TOOL, carRef(first).slice(0, 3), 'input-streaming'),
      ),
    ]
    expect(answerActivity(messages, 'streaming')).toBeNull()
  })

  it('goes once every call has returned', () => {
    const messages = [
      question,
      answer(call(CAR_DETAILS_TOOL, carRef(first), 'output-available')),
    ]
    expect(answerActivity(messages, 'streaming')).toBeNull()
  })

  it('reads only the calls still running', () => {
    const messages = [
      question,
      answer(
        call(CAR_DETAILS_TOOL, carRef(first), 'output-available'),
        { type: 'step-start' },
        call(CAR_DETAILS_TOOL, carRef(second), 'input-available'),
      ),
    ]
    expect(answerActivity(messages, 'streaming')).toBe(
      `Fletti upp ${nameOf(second)}`,
    )
  })

  it("says when it is fetching a seller's link", () => {
    const messages = [
      question,
      answer(
        { type: 'text', text: 'Hér er síða seljandans.', state: 'done' },
        call(SELLER_LINK_TOOL, carRef(first), 'input-available'),
      ),
    ]
    expect(answerActivity(messages, 'streaming')).toBe(
      'Sæki tengil á síðu seljandans',
    )
  })

  it('puts the car details first when both are running', () => {
    const messages = [
      question,
      answer(
        call(SELLER_LINK_TOOL, carRef(first), 'input-available'),
        call(CAR_DETAILS_TOOL, carRef(second), 'input-available'),
      ),
    ]
    expect(answerActivity(messages, 'streaming')).toBe(
      `Fletti upp ${nameOf(second)}`,
    )
  })

  it('says nothing unless an answer is streaming', () => {
    const running = [
      question,
      answer(call(CAR_DETAILS_TOOL, carRef(first), 'input-available')),
    ]
    expect(answerActivity(running, 'ready')).toBeNull()
    expect(answerActivity(running, 'error')).toBeNull()
    expect(answerActivity([question], 'streaming')).toBeNull()
  })
})
