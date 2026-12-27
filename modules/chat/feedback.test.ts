import { describe, expect, it } from 'vitest'

import {
  FEEDBACK_TOOL,
  feedbackDraft,
  feedbackPage,
  MAX_FEEDBACK_PAGE_LENGTH,
  openDraftId,
} from './feedback'
import type { ChatMessage } from './message'

const answer = (
  id: string,
  input: unknown,
  state = 'output-available',
): ChatMessage =>
  ({
    id: `a-${id}`,
    role: 'assistant',
    parts: [
      { type: `tool-${FEEDBACK_TOOL}`, toolCallId: id, state, input },
      { type: 'text', text: 'Lestu þetta yfir.' },
    ],
  }) as ChatMessage

const draft = { kind: 'missingCar', message: 'Það vantar BYD Sealion 7.' }

describe('feedbackDraft', () => {
  it('reads the draft an answer holds', () => {
    expect(feedbackDraft(answer('c1', draft))).toEqual({ id: 'c1', ...draft })
  })

  it('goes without a title the route would refuse, or that is not there', () => {
    const titled = (title: unknown) =>
      feedbackDraft(answer('c1', { ...draft, title }))?.title
    expect(titled(' BYD Sealion 7 ')).toBe('BYD Sealion 7')
    for (const title of [undefined, 3, ' ', 'a'.repeat(101)]) {
      expect(titled(title)).toBeUndefined()
    }
  })

  it('waits for one that is still being written', () => {
    expect(
      feedbackDraft(answer('c1', { kind: 'info' }, 'input-streaming')),
    ).toBeUndefined()
  })

  it('reads nothing from one out of shape, as storage can hold anything', () => {
    for (const input of [
      undefined,
      null,
      {},
      { ...draft, kind: 'toString' },
      { ...draft, message: 3 },
    ]) {
      expect(feedbackDraft(answer('c1', input))).toBeUndefined()
    }
  })
})

describe('feedbackPage', () => {
  it('keeps the query, unless the route would refuse it for its length', () => {
    expect(feedbackPage('/', '?rod=verd')).toBe('/?rod=verd')
    const long = `?leit=${'a'.repeat(MAX_FEEDBACK_PAGE_LENGTH)}`
    expect(feedbackPage('/samanburdur', long)).toBe('/samanburdur')
  })
})

describe('openDraftId', () => {
  it('is the newest, past the answers with none', () => {
    const plain: ChatMessage = {
      id: 'a-plain',
      role: 'assistant',
      parts: [{ type: 'text', text: 'Já.' }],
    }
    expect(openDraftId([answer('c1', draft), answer('c2', draft), plain])).toBe(
      'c2',
    )
    expect(openDraftId([plain])).toBeUndefined()
  })
})
