import { describe, expect, it } from 'vitest'

import { getAnswerList, readListMarker } from './answerList'
import type { ChatMessage } from './message'
import cars from '@/modules/data/cars'
import { getFiltersFromQuery } from '@/modules/list/query'

const answer = (list: string): ChatMessage => ({
  id: 'a',
  role: 'assistant',
  parts: [{ type: 'text', text: 'Svar.' }],
  metadata: { list },
})

describe('readListMarker', () => {
  it('reads a query as the list does', () => {
    expect(readListMarker('draegni=600&drif=AWD')).toBe('draegni=600&drif=AWD')
  })

  // What the route stores is what the button opens: the two have to agree
  it('round-trips through what the button reads', () => {
    const list = readListMarker(
      'merki=Kia,Range Rover&verd=8000000&saeti=7&hrodun=6.5&frambod=faanlegir',
    )!
    expect(getAnswerList(answer(list))).toEqual(
      getFiltersFromQuery({
        merki: 'Kia,Range Rover',
        verd: '8000000',
        saeti: '7',
        hrodun: '6.5',
        frambod: 'faanlegir',
      }),
    )
  })

  it('takes a leading ? and spaces around it', () => {
    expect(readListMarker(' ?saeti=7 ')).toBe('saeti=7')
  })

  it('puts the values through the parsers', () => {
    expect(readListMarker('saeti=6.2')).toBe('saeti=7')
  })

  // A dropped price would offer every car under an answer about cheap ones
  it('drops the whole marker when any key in it does not read', () => {
    expect(readListMarker('verd=6.000.000&drif=AWD')).toBeUndefined()
    expect(readListMarker('draegni=600&litur=raudur')).toBeUndefined()
    expect(readListMarker('dráttargeta=1500')).toBeUndefined()
    expect(readListMarker('toString=1')).toBeUndefined()
    expect(readListMarker('frambod=kannski')).toBeUndefined()
  })

  it('drops a marker with no filter in it', () => {
    expect(readListMarker('')).toBeUndefined()
    expect(readListMarker('Allir bílarnir')).toBeUndefined()
  })

  it('drops a query longer than a stored answer may carry', () => {
    const makes = [...new Set(cars.map((car) => car.make))]
    expect(readListMarker(`merki=${makes.join(',')}`)).toBeDefined()
    expect(readListMarker(`nafn=${'a'.repeat(700)}`)).toBeUndefined()
  })
})

describe('getAnswerList', () => {
  it('reads the filters an answer offers', () => {
    expect(getAnswerList(answer('draegni=600&drif=AWD,RWD'))).toEqual({
      range: 600,
      drive: ['AWD', 'RWD'],
    })
  })

  // The metadata comes back from the browser's storage
  it('offers nothing for a query that reads as no filter', () => {
    expect(getAnswerList(answer('litur=raudur'))).toBeUndefined()
  })

  it('offers nothing on a question', () => {
    expect(
      getAnswerList({ ...answer('saeti=7'), role: 'user' }),
    ).toBeUndefined()
  })
})
