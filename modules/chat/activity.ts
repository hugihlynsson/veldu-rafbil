import type { ChatStatus } from 'ai'

import { currentCarWithSlug } from '@/modules/data/cars'
import { agree } from '@/modules/copy/plural'
import { SELLER_LINK_TOOL } from './answerLinks'
import type { ChatMessage } from './message'

/** The advisor's tool for a car's ev-database page, named here so the browser need not load it */
export const CAR_DETAILS_TOOL = 'fetchCarDetails'

type Part = ChatMessage['parts'][number]

// A call whose input is still streaming has no car to name yet, and the line
// waits for it rather than read a half-written one
const isRunning = (part: Part, tool: string): boolean =>
  part.type === `tool-${tool}` &&
  'state' in part &&
  part.state === 'input-available'

const carOf = (part: Part): string | undefined => {
  const input = 'input' in part ? part.input : undefined
  const ref =
    typeof input === 'object' && input !== null && 'car' in input
      ? input.car
      : undefined
  if (typeof ref !== 'string') return undefined
  const car = currentCarWithSlug(ref.toLowerCase())
  // Make and model, as a trim's full label rarely fits the line on a phone
  return car && `${car.make} ${car.model}`
}

/**
 * What an answer on its way is waiting on, as a line under the dots, or null
 * while it waits on nothing the reader would recognise. Read from the tool
 * calls the model has made and not yet had back, so the line goes as each
 * one returns.
 */
export const answerActivity = (
  messages: ChatMessage[],
  status: ChatStatus,
): string | null => {
  const last = messages.at(-1)
  if (status !== 'streaming' || last?.role !== 'assistant') return null

  const details = last.parts.filter((part) => isRunning(part, CAR_DETAILS_TOOL))
  if (details.length > 0) {
    // Trims of one model are the same car to the reader
    const names = [...new Set(details.map(carOf))]
    if (names.length <= 2 && names.every(Boolean)) {
      return `Fletti upp ${names.join(' og ')}`
    }
    return details.length === 1
      ? 'Fletti upp bíl'
      : `Fletti upp ${details.length} ${agree(details.length, 'bíl', 'bílum')}`
  }

  return last.parts.some((part) => isRunning(part, SELLER_LINK_TOOL))
    ? 'Sæki tengil á síðu seljandans'
    : null
}
