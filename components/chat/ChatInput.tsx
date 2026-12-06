'use client'

import React, {
  Suspense,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react'
import { trackEvent } from 'fathom-client'
import {
  CHAT_SUGGESTIONS,
  getRandomSuggestions,
} from '@/modules/chat/suggestions'
import { MAX_QUESTION_LENGTH } from '@/modules/chat/questionLength'
import useInputModality, { getInputModality } from '@/utils/inputModality'
import clsx from 'clsx'
import dynamic from 'next/dynamic'
import type { Filters } from '@/modules/list/filters'
import { agree } from '@/modules/copy/plural'
import SuggestionPills from '@/components/SuggestionPills'
import SearchIcon from '@/components/SearchIcon'
import SendIcon from '@/components/SendIcon'
import type { BarAction } from '@/components/filters/FilterSuggestions'
import type { ShownSuggestions } from '@/modules/list/suggestionOutcome'
import reportSuggestionOutcome from '@/utils/reportSuggestionOutcome'

// The parser and its patterns are fetched once someone focuses the input,
// rather than with the chat. One import for both, as in ChatContainer.
const importFilterSuggestions = () =>
  import('@/components/filters/FilterSuggestions')
const FilterSuggestions = dynamic(importFilterSuggestions)

const noAction: BarAction = { text: '', filter: null }

// The longest a send waits on the suggestions before it goes to the chat:
// past the route's own timeout, for a chunk that never arrives
const READ_WAIT = 2_000

export interface ChatInputQuestions {
  list: ReadonlyArray<string>
  onPick: (question: string) => void
  /** Their room in the chat is out of view, so they would stand over it */
  concealed: boolean
}

interface Props {
  onOpenChat: () => void
  hide?: boolean
  disabled?: boolean
  hasMessages: boolean
  sendMessage: (message: string) => void
  inputRef?: React.Ref<HTMLInputElement>
  /** Held by the caller: this input is remounted as it moves in and out */
  value: string
  onValueChange: (value: string) => void
  /** The caller's too: only it knows a handed-back focus is not an arrival */
  showFocusRing: boolean
  onFocusRingChange: (show: boolean) => void
  /** Fired on focus, before anything is sent, so the caller can warm the chat */
  onIntent?: () => void
  /** Fades the pill in as it mounts */
  animateIn?: boolean
  /** In a sheet's dialog, raised clear of the panel's bottom edge */
  lifted?: boolean
  /** Its place on the page is taken, as by the comparison tray, so a lifted
   * bar fades in and out rather than rising from that place and back */
  placeTaken?: boolean
  /** The questions offered to start on; the general ones when left out */
  starters?: ReadonlyArray<string>
  /** The questions to go on with, which an open chat offers in their place */
  questions?: ChatInputQuestions
  /** Left out where the list is not what the bar can answer with, as
   * inside the chat */
  filterSuggestions?: {
    filters: Filters
    onApply: (filters: Filters) => void
    /** Typed with one car in view, on its page or in a sheet */
    aboutCar: boolean
  }
}

const ChatInput: React.FunctionComponent<Props> = ({
  onOpenChat,
  hide = false,
  disabled = false,
  hasMessages,
  sendMessage,
  inputRef,
  value,
  onValueChange,
  showFocusRing,
  onFocusRingChange,
  onIntent,
  animateIn = false,
  lifted = false,
  placeTaken = false,
  starters = CHAT_SUGGESTIONS,
  questions,
  filterSuggestions,
}) => {
  const [isFocused, setIsFocused] = useState(false)
  const [selectedSuggestions, setSelectedSuggestions] = useState<string[]>([])
  // Focus can outlive the page, as on a mouse's back button, and the last
  // page's questions would stay up on the next
  const [suggestedFrom, setSuggestedFrom] = useState(starters)
  if (starters !== suggestedFrom) {
    setSuggestedFrom(starters)
    setSelectedSuggestions(getRandomSuggestions(starters, 3))
  }
  // The filter pills are fetched on the first keystroke, then kept mounted so
  // they can play their exit when the text is cleared or the input left
  const [hasTyped, setHasTyped] = useState(value !== '')
  const [action, setAction] = useState<BarAction>(noAction)
  // Sent before the suggestions had read it, so it goes once they have
  const [sendWhenRead, setSendWhenRead] = useState<string | null>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const filterPills = useRef<ShownSuggestions | null>(null)
  useInputModality()

  const filter = filterSuggestions && value.trim() ? action.filter : null
  const carsLeft =
    filter && `${filter.count} ${agree(filter.count, 'bíll', 'bílar')}`

  const ask = () => {
    // A busy chat takes no message, however it was sent
    if (disabled) return
    if (filterPills.current) {
      reportSuggestionOutcome('sent', filterPills.current)
    }
    sendMessage(value)
    trackEvent('Sent message')
    onValueChange('')
    onOpenChat()
  }

  const send = (next: BarAction) => {
    if (filterSuggestions && next.filter) {
      trackEvent('Filtered from bar')
      if (filterPills.current) {
        reportSuggestionOutcome('appliedAll', filterPills.current)
      }
      filterSuggestions.onApply(next.filter.filters)
      onValueChange('')
      // Off the bar, so the list it narrowed is in view, keyboard and all
      formRef.current?.querySelector('input')?.blur()
    } else {
      ask()
    }
  }

  const handleAction = (next: BarAction) => {
    setAction(next)
    if (sendWhenRead !== null && next.text === sendWhenRead) {
      setSendWhenRead(null)
      send(next)
    }
  }

  const askUnread = useEffectEvent(() => {
    setSendWhenRead(null)
    ask()
  })
  useEffect(() => {
    if (sendWhenRead === null) return
    const timer = setTimeout(askUnread, READ_WAIT)
    return () => clearTimeout(timer)
  }, [sendWhenRead])

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const text = value.trim()
    if (text) {
      if (filterSuggestions && action.text !== text) setSendWhenRead(text)
      else send(action)
    } else if (hasMessages) {
      // Without this there is no keyboard route back into an open chat
      onOpenChat()
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onValueChange(e.target.value)
    setSendWhenRead(null)
    if (e.target.value) setHasTyped(true)
  }

  // :focus-visible matches a text field however focus arrived, click
  // included, so a text field drawing its own ring has to decide for itself
  const handleFocusRing = () => {
    onFocusRingChange(getInputModality() === 'keyboard')
  }

  const handleFocus = () => {
    handleFocusRing()
    setIsFocused(true)
    onIntent?.()
    if (filterSuggestions) void importFilterSuggestions()
    if (!hasMessages) {
      setSelectedSuggestions(getRandomSuggestions(starters, 3))
    }
  }

  // Opening on focus alone made this a keyboard trap: every tab onto it
  // reopened the modal, which put the focus back here
  const handleClick = () => {
    if (hasMessages) {
      onOpenChat()
    }
  }

  const handleSuggestionClick = (suggestion: string) => {
    sendMessage(suggestion)
    trackEvent('Selected suggestion')
    onValueChange('')
    setIsFocused(false)
    onOpenChat()
  }

  return (
    // A landmark that draws no box of its own, so whatever holds the bar lays
    // out as if it were not there
    <aside
      aria-label="Spjall"
      aria-hidden={hide || undefined}
      className="contents"
    >
      <div
        className={clsx(
          'fixed left-1/2 -translate-x-1/2 z-1000 pointer-events-none flex flex-col-reverse items-center gap-3 duration-300',
          // On the page only the hiding fades: a transition on the bottom drags
          // the bar behind a keyboard on its way in. A sheet is only ever on a
          // desktop, so there it rises from the page's place as the sheet opens
          // and goes back down as it leaves. Invisible once hidden, so a hidden
          // bar takes no tab or tap meant for what is in its place.
          lifted
            ? 'bottom-12 starting:bottom-6 group-data-[state=leaving]/modal:bottom-6 transition-[bottom,opacity,visibility] ease-out-cubic'
            : 'bottom-[calc(1rem+var(--keyboard-inset))] sm:bottom-[calc(1.5rem+var(--keyboard-inset))] transition-[opacity,visibility]',
          lifted &&
            placeTaken &&
            'starting:opacity-0 group-data-[state=leaving]/modal:opacity-0 group-data-[state=leaving]/modal:duration-200',
          hide && 'opacity-0 invisible',
        )}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setIsFocused(false)
            onFocusRingChange(false)
          }
        }}
      >
        <form
          ref={formRef}
          onSubmit={onSubmit}
          className={clsx(
            'pointer-events-auto flex items-center gap-2 p-2 pl-5 bg-veil/70 backdrop-blur-xl rounded-full shadow-(--shadow-pill) w-80 max-w-[90vw] transition-[width,scale] duration-300 ease-in-out border border-edge',
            showFocusRing && 'outline-2 outline-offset-2 outline-focus',
            isFocused ? 'w-bar scale-100' : 'scale-[0.98] hover:scale-100',
            animateIn && 'animate-bar-in',
          )}
        >
          <input
            ref={inputRef}
            type="text"
            maxLength={MAX_QUESTION_LENGTH}
            value={value}
            onChange={handleInputChange}
            onFocus={handleFocus}
            onClick={handleClick}
            placeholder="Spurðu Veldu Rafbíl"
            // The ring lives on the form, so it wraps the whole pill. Free to
            // shrink, as a field's own width of some 20 characters would push
            // the button out of a pill that larger text has filled
            className="flex-1 min-w-0 border-0 bg-transparent py-2 text-base font-normal text-tint outline-none placeholder:text-stone disabled:opacity-60"
          />
          <button
            onFocus={handleFocusRing}
            aria-label={
              carsLeft ? `Sía listann: ${carsLeft}` : 'Senda skilaboð'
            }
            type="submit"
            // A busy chat takes no message, but the list still takes a filter
            disabled={(disabled && !filter) || !value.trim()}
            // Keeps the input's blur from clearing the suggestions before the
            // click lands; Safari does not focus buttons on click
            onMouseDown={(event) => event.preventDefault()}
            className={clsx(
              'appearance-none h-9 flex items-center justify-center gap-1.5 bg-sky border-0 rounded-full text-on-sky cursor-pointer transition duration-200 shrink-0 hover:enabled:bg-sky-hover disabled:opacity-40 disabled:cursor-not-allowed',
              filter ? 'px-3.5 text-sm font-semibold whitespace-nowrap' : 'w-9',
            )}
          >
            {carsLeft ? (
              <>
                <SearchIcon size={15} />
                {carsLeft}
              </>
            ) : (
              <SendIcon size={20} />
            )}
          </button>
        </form>

        {filterSuggestions && hasTyped && (
          // Its own boundary: suspending on the chunk would otherwise swap out
          // the input mid-word, and the keystrokes typed meanwhile with it
          <Suspense fallback={null}>
            <FilterSuggestions
              // Kept reading while a send waits on it, should the input be left
              active={
                (isFocused || sendWhenRead !== null) && value.trim() !== ''
              }
              text={value}
              aboutCar={filterSuggestions.aboutCar}
              filters={filterSuggestions.filters}
              onApply={filterSuggestions.onApply}
              onShownChange={(shown) => {
                filterPills.current = shown
              }}
              onAction={handleAction}
              onAsk={ask}
            />
          </Suspense>
        )}

        <SuggestionPills
          label="Tillögur að spurningum"
          concealed={questions?.concealed}
          pills={(questions
            ? value
              ? []
              : questions.list
            : isFocused && !hasMessages && !value
              ? selectedSuggestions
              : []
          ).map((question, index) => ({
            key: question,
            content: question,
            onClick: () =>
              questions
                ? questions.onPick(question)
                : handleSuggestionClick(question),
            // Top last, once the input has widened under them
            enterDelay: Math.max(0, 0.45 - index * 0.1),
          }))}
        />
      </div>
    </aside>
  )
}

export default ChatInput
