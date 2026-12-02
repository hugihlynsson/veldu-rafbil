'use client'

import React from 'react'
import clsx from 'clsx'
import { trackEvent } from 'fathom-client'

import addDecimalSeparators from '@/modules/copy/addDecimalSeparators'
import { agree } from '@/modules/copy/plural'
import type { AnswerList } from '@/modules/chat/answerList'
import { filterFieldList, type Filters } from '@/modules/list/filters'
import { getConversationId } from '@/utils/chatStorage'
import { track } from '@/utils/track'
import type { ListFrom } from './ChatModal'

interface Props {
  list: AnswerList
  /** Drawn up to the answer's cards, as the comparison link is, its tap
   * area kept; an answer can offer the list with none */
  underCards: boolean
  from: ListFrom
  animate: boolean
  onOpen: (filters: Filters) => void
}

/**
 * A link from an answer to the list, filtered to the group of cars it
 * describes, a line under their cards as the comparison's is
 */
const ListAnswerCars: React.FunctionComponent<Props> = ({
  list: { filters, count },
  underCards,
  from,
  animate,
  onOpen,
}) => (
  <div
    className={clsx(
      'px-5 mb-4',
      underCards && '-mt-2',
      animate && 'animate-follow-up-in',
    )}
  >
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
      className="group inline-flex items-center gap-1.5 py-1 text-sm font-semibold text-tint text-left cursor-pointer transition-colors duration-150 hover:text-stone"
    >
      {`Sjá ${agree(count, '', 'alla ')}${addDecimalSeparators(count)} ${agree(count, 'bíl', 'bíla')} í listanum`}
      <span
        aria-hidden
        className="transition-transform duration-200 group-hover:translate-x-0.5"
      >
        →
      </span>
    </button>
  </div>
)

export default ListAnswerCars
