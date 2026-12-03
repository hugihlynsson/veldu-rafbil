import { describe, expect, it } from 'vitest'

import {
  getAnswerList,
  listHolds,
  readListMarker,
  readStoredList,
} from './answerList'
import type { ChatMessage } from './message'
import cars from '@/modules/data/cars'
import carFilter from '@/modules/list/carFilter'
import { getFiltersFromQuery } from '@/modules/list/query'

const answer = (list: string, carIds: string[] = []): ChatMessage => ({
  id: 'a',
  role: 'assistant',
  parts: [{ type: 'text', text: 'Svar.' }],
  metadata: { list, cars: carIds },
})

describe('readListMarker', () => {
  it('reads a query as the list does', () => {
    expect(readListMarker('draegni=600&drif=AWD')).toBe('draegni=600&drif=AWD')
  })

  // What the route stores is what the link opens: the two have to agree
  it('round-trips through what the link reads', () => {
    const list = readListMarker(
      'merki=Kia,Range Rover&verd=8000000&saeti=7&hrodun=6.5&frambod=faanlegir',
    )!
    expect(readStoredList(list)).toEqual(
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
    expect(readListMarker('draegni=600&__proto__=x')).toBeUndefined()
    expect(readListMarker('frambod=kannski')).toBeUndefined()
  })

  it('drops a marker with no filter in it', () => {
    expect(readListMarker('')).toBeUndefined()
    expect(readListMarker('Allir bílarnir')).toBeUndefined()
  })

  // As the list lifts it, so the stored list is the one the link opens
  it('moves a make named as a name to the make filter', () => {
    expect(readListMarker('nafn=MG')).toBe('merki=MG')
    expect(readListMarker('nafn=Kia,EV3')).toBe('merki=Kia&nafn=EV3')
    expect(readListMarker('merki=Ekkert')).toBeUndefined()
  })

  it('drops a query longer than a stored answer may carry', () => {
    const makes = [...new Set(cars.map((car) => car.make))]
    expect(readListMarker(`merki=${makes.join(',')}`)).toBeDefined()
    expect(readListMarker(`nafn=${'a'.repeat(700)}`)).toBeUndefined()
  })
})

describe('getAnswerList', () => {
  it('reads the filters an answer offers', () => {
    expect(getAnswerList(answer('draegni=600&drif=AWD,RWD'))?.filters).toEqual({
      range: 600,
      drive: ['AWD', 'RWD'],
    })
  })

  it('counts the cars as the list does', () => {
    const filters = { seats: 7 }
    expect(getAnswerList(answer('saeti=7'))?.count).toBe(
      cars.filter(carFilter(filters)).length,
    )
  })

  // A list stored before it was lifted, or by a client that did not lift it
  it('counts a stored list with the makes the list lifts', () => {
    expect(getAnswerList(answer('nafn=MG'))).toEqual(
      getAnswerList(answer('merki=MG')),
    )
  })

  // The link would only repeat the cards above it
  it('offers nothing when the list holds no more than the answer shows', () => {
    const sevenSeaters = cars.filter(carFilter({ seats: 7 }))
    expect(
      getAnswerList(
        answer(
          'saeti=7',
          sevenSeaters.map((car) => car.id),
        ),
      ),
    ).toBeUndefined()
    expect(
      getAnswerList(
        answer(
          'saeti=7',
          sevenSeaters.slice(1).map((car) => car.id),
        ),
      ),
    ).toBeDefined()
  })

  // The cards are the model's pick, and a list no larger can still be
  // cars it never named
  it('offers a list of other cars than the answer shows, however few', () => {
    const makes = Map.groupBy(cars, (car) => car.make)
    const [make, ofMake] = [...makes].find(([, list]) => list.length <= 3)!
    const others = cars.filter((car) => car.make !== make).slice(0, 3)
    expect(
      getAnswerList(
        answer(
          `merki=${make}`,
          others.map((car) => car.id),
        ),
      )?.count,
    ).toBe(ofMake.length)
  })

  it('tells whether the list holds cars, by its filters', () => {
    const list = getAnswerList(answer('saeti=7'))!
    const sevenSeaters = cars.filter(carFilter({ seats: 7 }))
    const fiveSeater = cars.find((car) => !carFilter({ seats: 7 })(car))!
    expect(listHolds(list, sevenSeaters.slice(0, 3))).toBe(true)
    expect(listHolds(list, [sevenSeaters[0]!, fiveSeater])).toBe(false)
  })

  it('offers nothing for a list with no car in it', () => {
    expect(getAnswerList(answer('verd=1000000'))).toBeUndefined()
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
