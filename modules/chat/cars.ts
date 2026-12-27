import cars, { currentCarWithSlug, type Car } from '@/modules/data/cars'
import { carSlug } from '@/modules/data/getCarId'
import { MIN_COMPARED } from '@/modules/detail/comparison'
import { findMentionedCars } from './mentionedCars'
import { getMessageText, MAX_TAGGED_CARS, type ChatMessage } from './message'

/**
 * What the prompt gives the model to tag a car with: its id less the `car-`
 * every id starts with. The id rather than a number in the list, so a ref
 * misremembered names no car and is dropped, where a wrong number would show
 * the wrong one.
 */
export const carRef = (car: Car): string => carSlug(car)

const carsById = new Map(cars.map((car) => [car.id, car]))

/** The ids of the cars an answer tagged, in its order, each real and once */
export const resolveCarRefs = (refs: string[]): string[] => {
  const ids = refs.flatMap(
    (ref) => currentCarWithSlug(ref.toLowerCase())?.id ?? [],
  )
  return [...new Set(ids)].slice(0, MAX_TAGGED_CARS)
}

/**
 * The cars an answer is about: the ones the model tagged, best first. One it
 * tagged none in falls back to the cars its text names.
 */
export const getAnswerCars = (message: ChatMessage): Car[] => {
  // A stored answer can name a car that has since left the list
  const tagged = (message.metadata?.cars ?? []).flatMap(
    (id) => carsById.get(id) ?? [],
  )
  return tagged.length > 0 ? tagged : findMentionedCars(getMessageText(message))
}

/**
 * The cars to show under an answer. None when the page in view is about every
 * one of them already, unless they narrow its comparison to fewer cars;
 * beside another car the page's own stays, as the two are there to compare.
 */
export const getAnswerCards = (
  message: ChatMessage,
  about: ReadonlyArray<string> = [],
): Car[] => {
  const answerCars = getAnswerCars(message)
  const narrows =
    answerCars.length >= MIN_COMPARED && answerCars.length < about.length
  return !narrows && answerCars.every((car) => about.includes(carSlug(car)))
    ? []
    : answerCars
}

// Three is enough to choose between, and the most a comparison shows in
// columns without crowding a phone
export const COMPARED_FROM_ANSWER = 3

/**
 * The cars the comparison link under an answer's cards compares: the first of
 * them, as they are listed best first. None for one card or none.
 */
export const getAnswerComparison = (cards: ReadonlyArray<Car>): Car[] =>
  cards.length >= MIN_COMPARED ? cards.slice(0, COMPARED_FROM_ANSWER) : []
