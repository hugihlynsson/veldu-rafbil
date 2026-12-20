'use client'

import { Suspense, useEffect, useEffectEvent, useState } from 'react'
import { createPortal, flushSync } from 'react-dom'
import dynamic from 'next/dynamic'
import { usePathname } from 'next/navigation'
import ChatInput, { type ChatInputQuestions } from './ChatInput'
import type { ListFrom } from './ChatModal'
import type { Car } from '@/modules/data/cars'
import { carSlug } from '@/modules/data/getCarId'
import { CHAT_SUGGESTIONS } from '@/modules/chat/suggestions'
import type { Filters } from '@/modules/list/filters'
import useChunk from '@/utils/useChunk'
import { loadShrinkwrap } from '@/utils/useShrinkwrap'
import useComposer from '@/utils/useComposer'
import useConversation from '@/utils/useConversation'
import useKeyboardInset from '@/utils/useKeyboardInset'
import { track } from '@/utils/track'

// react-markdown is fetched the first time the chat opens, warmed on focus,
// or on load while there is a conversation to go back to.
// One import for both: written twice, each is built as a copy of its own and
// the warm-up fetches the other, and an import() inside the component makes
// the React Compiler skip it.
const importChatModal = () => import('./ChatModal')
const ChatModal = dynamic(importChatModal)

/** Whether filters came from a pill above the bar or an answer's button */
export type AskedFrom = 'pill' | 'answer'

interface Props {
  hide: boolean
  /** A sheet's place for the bar while one is over the page, which
   * showModal() makes inert and covers */
  container?: HTMLElement | null
  /** The bar's place on the page is taken, as by the comparison tray, while
   * a sheet holds it */
  placeTaken?: boolean
  /** Called once the chat has closed, so the car's card can take the focus */
  onShowCar: (car: Car) => void
  /** The filters the bar suggests changes to as it is typed in: the list's,
   * or none on a car's page. Applying them off the list goes to it, as does
   * an answer's button to it. */
  filters?: Filters
  onApplyFilters?: (filters: Filters, from?: AskedFrom) => void
  /** The cars the page it is on is about, which each question carries */
  about?: ReadonlyArray<Car>
  /** The questions offered to start on; the general ones when left out */
  starters?: ReadonlyArray<string>
}

export default function ChatContainer({
  hide,
  container,
  placeTaken,
  onShowCar,
  filters,
  onApplyFilters,
  about,
  starters = CHAT_SUGGESTIONS,
}: Props) {
  const conversation = useConversation(about && { about: about.map(carSlug) })
  const composer = useComposer()
  const chatModal = useChunk(importChatModal)
  const [wantsChatOpen, setWantsChatOpen] = useState<boolean>(false)
  // The bar outlives the page, so a link in an answer, or back, would leave
  // the chat open over the next one
  const pathname = usePathname()
  const [openedOn, setOpenedOn] = useState<string>(pathname)
  if (pathname !== openedOn) {
    setOpenedOn(pathname)
    setWantsChatOpen(false)
  }
  // The input remounts each time it moves between the page and a dialog, and
  // only its first arrival on the page is an entrance
  const [hasMoved, setHasMoved] = useState<boolean>(false)
  if (container && !hasMoved) setHasMoved(true)

  // Waits for the modal's chunk, as handing over while it is in flight would
  // take the input with it, and for the session, as the modal keeps what it
  // was opened on to tell the messages already said from the ones arriving
  const { session } = conversation
  const isChatOpen = wantsChatOpen && chatModal.isLoaded && session !== null

  // Only before a conversation, as the bar is the chat itself after one
  const offersFilters =
    !isChatOpen &&
    !conversation.hasMessages &&
    (about ? about.length === 1 : !container)

  // Not while it waits to open, as the input it gives way to holds the focus,
  // and on a phone the keyboard with it
  const preview = !wantsChatOpen && conversation.hasMessages

  const openChat = () => {
    chatModal.load()
    loadShrinkwrap().catch(() => {})
    if (!wantsChatOpen) track({ name: 'chat_opened' })
    setWantsChatOpen(true)
    setHasMoved(true)
  }

  // The sheet is over the list, at the car's address
  const listFrom: ListFrom | undefined = !onApplyFilters
    ? undefined
    : container
      ? 'sheet'
      : pathname === '/'
        ? 'list'
        : 'page'

  // Ready before the shut chat is opened, so it opens at once rather than
  // through the input that stands in for it while it loads
  const { hasMessages } = conversation
  const warmChatModal = useEffectEvent(() => chatModal.load())
  useEffect(() => {
    if (hasMessages) warmChatModal()
  }, [hasMessages])

  // Keeps the input above a phone keyboard rather than behind it
  useKeyboardInset()

  // One input in two places: showModal() makes everything outside it inert
  const chatInput = (questions?: ChatInputQuestions) => (
    <ChatInput
      {...composer.inputProps}
      onIntent={() => {
        chatModal.load()
        loadShrinkwrap().catch(() => {})
        conversation.load()
        track({ name: 'chat_bar_focused' })
      }}
      onOpenChat={() => {
        if (!preview) return openChat()
        // The chat can take a moment yet, as it suspends on its first render,
        // so the input that takes the shut chat's place takes the focus at
        // once: a phone raises its keyboard only for a focus inside the tap,
        // and the keys typed meanwhile land in it
        flushSync(openChat)
        composer.ref.current?.focus({ preventScroll: true })
      }}
      preview={preview}
      animateIn={!hasMoved}
      lifted={Boolean(container) && !isChatOpen}
      placeTaken={placeTaken}
      hide={hide}
      disabled={conversation.isBusy}
      hasMessages={conversation.hasMessages}
      sendMessage={conversation.send}
      starters={starters}
      questions={questions}
      filterSuggestions={
        offersFilters && filters && onApplyFilters
          ? { filters, onApply: onApplyFilters, aboutCar: Boolean(about) }
          : undefined
      }
    />
  )

  return (
    <>
      {conversation.engine}
      {isChatOpen ? (
        // Its own boundary: the modal suspends on its first render even with
        // its chunk in, and the one above would hide the engine with it.
        // Strict Mode remounts what reappears, and the engine stops the
        // question just sent as it unmounts.
        <Suspense fallback={chatInput()}>
          <ChatModal
            session={session}
            composer={chatInput}
            composerRef={composer.ref}
            about={about?.map(carSlug)}
            starters={starters}
            listFrom={listFrom}
            onDone={(picked) => {
              setWantsChatOpen(false)
              // A car picked from the answer opens instead, and the list
              // asked for is shown, as each is what is looked at next
              composer.release({ returnFocus: !picked })
              if (picked && 'car' in picked) onShowCar(picked.car)
              else if (picked) onApplyFilters?.(picked.filters, 'answer')
            }}
          />
        </Suspense>
      ) : container ? (
        createPortal(chatInput(), container)
      ) : (
        chatInput()
      )}
    </>
  )
}
