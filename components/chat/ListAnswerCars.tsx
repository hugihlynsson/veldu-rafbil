'use client'

import React from 'react'
import clsx from 'clsx'
import { trackEvent } from 'fathom-client'

import cars from '@/modules/data/cars'
import addDecimalSeparators from '@/modules/copy/addDecimalSeparators'
import { agree } from '@/modules/copy/plural'
import carFilter from '@/modules/list/carFilter'
import { filterChipText } from '@/modules/list/filterChips'
import {
  filterFieldList,
  filterKeys,
  type Filters,
} from '@/modules/list/filters'
import { ListIcon } from '@/components/list/ViewIcons'
import { getConversationId } from '@/utils/chatStorage'
import { track } from '@/utils/track'
import type { ListFrom } from './ChatModal'

interface Props {
  filters: Filters
  /** The answer's own car cards, which a list of no more would only repeat */
  shownCars: number
  from: ListFrom
  animate: boolean
  onOpen: (filters: Filters) => void
}

/**
 * A button from an answer to the list, filtered to the group of cars it
 * describes. The count is the list's own, never the model's.
 */
const ListAnswerCars: React.FunctionComponent<Props> = ({
  filters,
  shownCars,
  from,
  animate,
  onOpen,
}) => {
  const count = cars.filter(carFilter(filters)).length
  if (count === 0 || count <= shownCars) return null

  const label = `Sjá ${agree(count, '', 'alla ')}${addDecimalSeparators(count)} ${agree(count, 'bíl', 'bíla')} í listanum`
  const chips = filterKeys.flatMap((key) => {
    const value = filters[key]
    if (value === undefined) return []
    const chip = filterChipText(key, value)
    return [`${chip.label} ${chip.value}`]
  })

  return (
    <div className="px-5 mb-4">
      <button
        type="button"
        onClick={() => {
          trackEvent('List opened from chat')
          track({
            name: 'list_opened',
            filters: filterFieldList(filters),
            count,
            from,
            conversationId: getConversationId(),
          })
          onOpen(filters)
        }}
        className={clsx(
          'group flex items-center gap-3 w-full max-w-[500px] py-2.5 pl-2.5 pr-4 rounded-card border border-line bg-tile text-left cursor-pointer transition duration-200 hover:bg-tile-hover hover:-translate-y-0.5 hover:shadow-(--shadow-chip-hover) active:translate-y-0 active:shadow-(--shadow-chip-press)',
          animate && 'animate-follow-up-in',
        )}
      >
        <div
          aria-hidden
          className="flex shrink-0 items-center justify-center w-12 h-8 rounded-lg bg-tile-hover text-stone"
        >
          <ListIcon />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold">{label}</div>
          <div className="text-xs font-medium text-stone truncate">
            {chips.join(' · ')}
          </div>
        </div>
        <span
          aria-hidden
          className="text-stone transition-transform duration-200 group-hover:translate-x-0.5"
        >
          →
        </span>
      </button>
    </div>
  )
}

export default ListAnswerCars
