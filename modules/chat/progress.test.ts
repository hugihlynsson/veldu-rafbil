import { APICallError } from 'ai'
import { describe, expect, it } from 'vitest'

import type { ChatMessage } from './message'
import { isAwaitingText, rateLimitedText, unansweredReason } from './progress'

const question: ChatMessage = {
  id: 'q1',
  role: 'user',
  parts: [{ type: 'text', text: 'Hvaða bíll fer lengst?' }],
}

const answer: ChatMessage = {
  id: 'a1',
  role: 'assistant',
  parts: [{ type: 'step-start' }, { type: 'text', text: 'Þessi.' }],
}

const toolCallOnly: ChatMessage = {
  id: 'a1',
  role: 'assistant',
  parts: [{ type: 'step-start' }],
}

// What useChat throws for a response that is not ok
const failedWith = (statusCode: number) =>
  new APICallError({
    message: 'failed',
    url: '/api/chat',
    requestBodyValues: undefined,
    statusCode,
  })

describe('isAwaitingText', () => {
  it('waits while the question is on its way', () => {
    expect(isAwaitingText([question], 'submitted')).toBe(true)
  })

  it('waits through a step with no text yet', () => {
    expect(isAwaitingText([question, toolCallOnly], 'streaming')).toBe(true)
  })

  it('stops once the answer has text to show', () => {
    expect(isAwaitingText([question, answer], 'streaming')).toBe(false)
  })

  // A question that failed has nothing on its way, and waiting on it would
  // show the typing indicator for good
  it('does not wait on a question nothing is answering', () => {
    expect(isAwaitingText([question], 'ready')).toBe(false)
    expect(isAwaitingText([question], 'error')).toBe(false)
  })
})

describe('unansweredReason', () => {
  it('is nothing unless the answer failed', () => {
    expect(unansweredReason('ready', undefined, false)).toBe(null)
    expect(unansweredReason('submitted', undefined, false)).toBe(null)
    expect(unansweredReason('streaming', undefined, false)).toBe(null)
  })

  it('says so when an answer stopped short without an error', () => {
    expect(unansweredReason('ready', undefined, true)).toBe(
      'Svarið barst ekki allt',
    )
    expect(unansweredReason('submitted', undefined, true)).toBe(null)
  })

  it('says so when the route turned the question away for the rate', () => {
    expect(unansweredReason('error', failedWith(429), false)).toBe(
      rateLimitedText,
    )
  })

  it('apologises for any other failure', () => {
    expect(unansweredReason('error', failedWith(500), false)).toBe(
      'Úps, eitthvað fór úrskeiðis',
    )
    expect(unansweredReason('error', new Error('offline'), false)).toBe(
      'Úps, eitthvað fór úrskeiðis',
    )
  })
})
