'use client'

import React, { Suspense, useLayoutEffect, useRef, useState } from 'react'
import { trackEvent } from 'fathom-client'
import { CHAT_SUGGESTIONS } from '@/modules/chat/suggestions'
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
import useBarAction from '@/utils/useBarAction'
import useStarterQuestions from '@/utils/useStarterQuestions'

// The parser and its patterns are fetched once someone focuses the input,
// rather than with the chat. One import for both, as in ChatContainer.
const importFilterSuggestions = () =>
  import('@/components/filters/FilterSuggestions')
const FilterSuggestions = dynamic(importFilterSuggestions)

// The pill the bar is drawn in, as an input or as the chat it stands for
// The photos pass under the bar, so its fill and the placeholder's are what keep
// 4.5:1 over a black one in light and a white one in dark
const pill =
  'pointer-events-auto flex items-center gap-2 p-2 pl-5 bg-veil/80 backdrop-blur-xl rounded-full shadow-(--shadow-pill) w-80 max-w-[90vw] transition-[width,scale] duration-300 ease-in-out border border-edge'

const PLACEHOLDER = 'Spurðu Veldu Rafbíl'

export interface ChatInputQuestions {
  list: ReadonlyArray<string>
  onPick: (question: string) => void
  /** Their room in the chat is out of view, so they would stand over it */
  concealed: boolean
}

interface Props {
  onOpenChat: () => void
  /**
   * The chat itself, shut, while there is a conversation: a button rather
   * than an input. Opening on focus would make it a stop that can never be
   * tabbed past, as closing has to hand the focus back beside it.
   */
  preview?: boolean
  previewRef?: React.Ref<HTMLButtonElement>
  hide?: boolean
  disabled?: boolean
  hasMessages: boolean
  sendMessage: (message: string) => void
  inputRef?: React.Ref<HTMLInputElement>
  /** Held by the caller: this input is remounted as it moves in and out */
  value: string
  onValueChange: (value: string) => void
  /** The caller's too, as the ring has to follow the bar into the dialog */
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
  preview = false,
  previewRef,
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
  // The filter pills are fetched on the first keystroke, then kept mounted so
  // they can play their exit when the text is cleared or the input left
  const [hasTyped, setHasTyped] = useState(value !== '')
  const starterQuestions = useStarterQuestions(starters)
  const formRef = useRef<HTMLFormElement>(null)
  const filterPills = useRef<ShownSuggestions | null>(null)
  useInputModality()

  // The shut chat gives way to an input under the focus once its conversation
  // is gone, as when it is cleared or fails to restore. A keyboard carries on
  // from there rather than from the top of the page. React fires no blur for
  // a removed element, so this outlives the button.
  const previewHasFocus = useRef<boolean>(false)
  useLayoutEffect(() => {
    if (preview || !previewHasFocus.current) return
    previewHasFocus.current = false
    if (getInputModality() !== 'keyboard') return
    formRef.current?.querySelector('input')?.focus({ preventScroll: true })
  }, [preview])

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

  const bar = useBarAction(Boolean(filterSuggestions), send)
  const filter = filterSuggestions && value.trim() ? bar.action.filter : null
  const carsLeft =
    filter && `${filter.count} ${agree(filter.count, 'bíll', 'bílar')}`

  const onSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    const text = value.trim()
    if (text) {
      bar.submit(text)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onValueChange(e.target.value)
    bar.cancel()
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
    if (!hasMessages) starterQuestions.redraw()
  }

  // Typing on the shut chat is typing into it
  const handlePreviewKeyDown = (event: React.KeyboardEvent) => {
    const { key, metaKey, ctrlKey, altKey } = event
    if (key.length !== 1 || key === ' ' || metaKey || ctrlKey || altKey) return
    event.preventDefault()
    onValueChange(value + key)
    onOpenChat()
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
        {preview ? (
          <button
            ref={previewRef}
            type="button"
            aria-haspopup="dialog"
            onFocus={() => {
              previewHasFocus.current = true
              onIntent?.()
            }}
            onBlur={() => {
              previewHasFocus.current = false
            }}
            onClick={onOpenChat}
            onKeyDown={handlePreviewKeyDown}
            className={clsx(
              pill,
              'scale-[0.98] hover:scale-100 cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
              animateIn && 'animate-bar-in',
            )}
          >
            <span
              className={clsx(
                'flex-1 min-w-0 truncate py-2 text-base',
                value ? 'text-tint' : 'text-tint/80',
              )}
            >
              {value || PLACEHOLDER}
            </span>
            <span
              aria-hidden
              className={clsx(
                'size-9 flex items-center justify-center bg-sky rounded-full text-on-sky shrink-0',
                !value.trim() && 'opacity-40',
              )}
            >
              <SendIcon size={20} />
            </span>
          </button>
        ) : (
          <form
            ref={formRef}
            onSubmit={onSubmit}
            className={clsx(
              pill,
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
              placeholder={PLACEHOLDER}
              aria-label={PLACEHOLDER}
              // The ring lives on the form, so it wraps the whole pill. Free to
              // shrink, as a field's own width of some 20 characters would push
              // the button out of a pill that larger text has filled
              className="flex-1 min-w-0 border-0 bg-transparent py-2 text-base font-normal text-tint outline-none placeholder:text-tint/80 disabled:opacity-60"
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
                filter
                  ? 'px-3.5 text-sm font-semibold whitespace-nowrap'
                  : 'w-9',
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
        )}

        {filterSuggestions && hasTyped && (
          // Its own boundary: suspending on the chunk would otherwise swap out
          // the input mid-word, and the keystrokes typed meanwhile with it
          <Suspense fallback={null}>
            <FilterSuggestions
              // Kept reading while a send waits on it, should the input be left
              active={(isFocused || bar.waiting) && value.trim() !== ''}
              text={value}
              aboutCar={filterSuggestions.aboutCar}
              filters={filterSuggestions.filters}
              onApply={filterSuggestions.onApply}
              onShownChange={(shown) => {
                filterPills.current = shown
              }}
              onAction={bar.onRead}
              onAsk={ask}
            />
          </Suspense>
        )}

        <SuggestionPills
          label="Tillögur að spurningum"
          concealed={questions?.concealed}
          pills={(value
            ? []
            : questions
              ? questions.list
              : isFocused && !hasMessages
                ? starterQuestions.questions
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
