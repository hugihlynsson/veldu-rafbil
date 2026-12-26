'use client'

import React, { Fragment, useEffect, useRef, useState } from 'react'
import clsx from 'clsx'
import type { Car } from '@/modules/data/cars'
import { carSlug } from '@/modules/data/getCarId'
import {
  askedElsewhere,
  pagesStarted,
  getFollowUps,
  isNewPage,
  sameCarSet,
  getMessageText,
  groupIntoTurns,
  withoutLastTurn,
} from '@/modules/chat/message'
import { isAwaitingText, unansweredReason } from '@/modules/chat/progress'
import { answerActivity } from '@/modules/chat/activity'
import { feedbackDraft, openDraftId } from '@/modules/chat/feedback'
import { getAnswerCars, getAnswerComparison } from '@/modules/chat/cars'
import { getAnswerList, listHolds } from '@/modules/chat/answerList'
import type { Filters } from '@/modules/list/filters'
import { getRandomSuggestions } from '@/modules/chat/suggestions'
import Modal, { panelMotion } from '@/components/Modal'
import type { ChatSession } from './ChatEngine'
import ChatHeader from './ChatHeader'
import ChatMessage from './ChatMessage'
import PageMarker from './PageMarker'
import MentionedCars from './MentionedCars'
import CompareAnswerCars from './CompareAnswerCars'
import ListAnswerCars from './ListAnswerCars'
import FeedbackCard from './FeedbackCard'
import TypingIndicator from './TypingIndicator'
import { getConversationId } from '@/utils/chatStorage'
import { track } from '@/utils/track'
import useScrollEdges from '@/utils/useScrollEdges'
import SuggestionPills from '@/components/SuggestionPills'
import type { ChatInputQuestions } from './ChatInput'
import useInView from '@/utils/useInView'

/**
 * The room the questions to go on with take at the foot of the last turn,
 * held by an unseen copy of them. The questions themselves stand on the
 * input, as the ones to start on do, and only while this room is in view, so
 * they never stand over the answer.
 */
const QuestionsRoom: React.FunctionComponent<{
  questions: ReadonlyArray<string>
  roomRef: (element: HTMLElement | null) => void
}> = ({ questions, roomRef }) => (
  <div ref={roomRef} aria-hidden inert className="invisible mt-auto pt-4">
    <SuggestionPills
      label=""
      pills={questions.map((question) => ({
        key: question,
        content: question,
        onClick: () => {},
      }))}
    />
  </div>
)

/**
 * The page in view, at the foot of a conversation not yet on it, with room
 * for its questions to start on. Scrolled to as the chat opens, past the last
 * question's own scroll, as it is what is new here.
 */
const PendingPage: React.FunctionComponent<{
  slugs: string[]
  questions: ReadonlyArray<string>
  roomRef: (element: HTMLElement | null) => void
}> = ({ slugs, questions, roomRef }) => {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    ref.current?.scrollIntoView({ block: 'end' })
  }, [])

  return (
    <div ref={ref} className="mt-auto pt-4 scroll-mb-24">
      <div className="px-5">
        <PageMarker slugs={slugs} current />
      </div>
      <QuestionsRoom questions={questions} roomRef={roomRef} />
    </div>
  )
}

/** Where the chat was when an answer's list was opened from it */
export type ListFrom = 'list' | 'sheet' | 'page'

/** What was picked from an answer, to be shown once the chat has closed */
export type Picked = { car: Car } | { filters: Filters }

interface Props {
  /** Once the chat has closed, with what was picked from an answer if any */
  onDone: (picked?: Picked) => void
  session: ChatSession
  /** Inside the dialog, since showModal() makes the page outside it inert,
   * with the questions to go on with standing on it */
  composer: (questions: ChatInputQuestions) => React.ReactNode
  /** Focused after open: showModal() would land on the close button */
  composerRef: React.RefObject<HTMLInputElement | null>
  /** The slugs of the cars the page is about, on a car's page or a comparison */
  about?: string[]
  /** The questions to start on there */
  starters: ReadonlyArray<string>
  /** Where the chat is, if an answer's list can be opened from here */
  listFrom?: ListFrom
}

const ChatModal: React.FunctionComponent<Props> = ({
  onDone,
  session,
  composer,
  composerRef,
  about,
  starters,
  listFrom,
}) => {
  // Held until the dialog has closed: the page behind it is inert until then,
  // and the car's card could not take the focus
  const picked = useRef<Picked | undefined>(undefined)
  const scrollEdges = useScrollEdges()
  const { messages, status, error, interrupted } = session
  const lastMessage = messages.at(-1)
  // Reopening shows what was already said as it was left; only what arrives
  // while the chat is open animates in, over the panel's own entrance
  const [idsOnOpen] = useState(() => new Set(messages.map(({ id }) => id)))
  // The cars and follow-ups wait for the stream, so they were only on screen
  // if it had finished
  const [settledIdOnOpen] = useState(() =>
    status === 'streaming' ? undefined : lastMessage?.id,
  )
  const animateExtras = lastMessage?.id !== settledIdOnOpen
  const lastAssistantText =
    lastMessage?.role === 'assistant' ? getMessageText(lastMessage) : ''
  // The last answer's offers are about where it was asked, which this page
  // may not be: its follow-ups and its comparison wait for a question here
  const elsewhere = askedElsewhere(messages, about)
  const followUps = elsewhere ? [] : getFollowUps(lastMessage)
  const answerCars =
    lastMessage?.role === 'assistant' && !elsewhere
      ? getAnswerComparison(lastMessage)
      : []
  // Nor is a link to the comparison the page already is any use
  const answerComparison =
    about && sameCarSet(answerCars.map(carSlug), about) ? [] : answerCars
  // Not held back elsewhere, as the comparison is: a filter reads the same
  // on any page
  const answerList =
    lastMessage && listFrom ? getAnswerList(lastMessage) : undefined
  // One link under an answer, where the list holds the cars the comparison
  // would; both, where the model picked cars outside it
  const offersComparison =
    answerComparison.length > 0 &&
    !(answerList && listHolds(answerList, answerComparison))
  const [pageStarters] = useState(() =>
    about ? getRandomSuggestions(starters, 3) : [],
  )

  const lastUserMessageId = messages.findLast((m) => m.role === 'user')?.id
  const pages = pagesStarted(messages)
  const isCurrent = (slugs: string[]) =>
    about !== undefined && sameCarSet(slugs, about)
  // A new page has its own questions, in place of the last answer's, which
  // are about where it was asked. None while an answer is on its way, as the
  // chat takes no question then, and each once, as a pill is keyed by its
  // text and a model can repeat itself.
  const isPending = isNewPage(messages, about)
  const isAnswering = status === 'submitted' || status === 'streaming'
  const questions = isAnswering
    ? []
    : [...new Set(isPending ? pageStarters : followUps)]
  // A little before the room is wholly clear of the input, so they are there
  // as the scroll comes to its end rather than only once it has
  const room = useInView(40)
  const pendingPage = isPending && (
    <PendingPage slugs={about!} questions={questions} roomRef={room.ref} />
  )

  const turns = groupIntoTurns(
    messages.filter(
      (message) => getMessageText(message) || feedbackDraft(message),
    ),
  )
  const unanswered = unansweredReason(status, error, interrupted)
  // Trying again drops a failed turn, card and all
  const holdsLastDraft = isAnswering || unanswered !== null
  // Nor does a draft not yet shown fold away the one being written in
  const openDraft = openDraftId(
    holdsLastDraft ? withoutLastTurn(messages) : messages,
  )

  const unansweredAlert = unanswered && (
    <div
      role="alert"
      className="flex items-center justify-between gap-3 mx-4 mb-4 rounded-full bg-alarm-surface p-3 pl-4 text-sm text-alarm"
    >
      <p className="font-medium">{unanswered}</p>
      <button
        onClick={session.retry}
        className="shrink-0 rounded-full bg-alarm-fill px-3 py-1.5 text-xs font-medium text-alarm hover:bg-alarm-fill-hover transition-colors cursor-pointer"
      >
        Reyna aftur
      </button>
    </div>
  )

  return (
    <Modal
      labelledBy="chat-modal-title"
      onDone={() => onDone(picked.current)}
      initialFocusRef={composerRef}
      className="items-start data-[state=visible]:backdrop:bg-backdrop"
    >
      {({ close, leaving }) => (
        <>
          <section
            className={clsx(
              'z-1 flex flex-col bg-glass/95 backdrop-blur-[20px] w-screen h-[calc(100dvh-var(--keyboard-inset)-var(--viewport-offset))] overflow-hidden chat-panel:h-[calc(100dvh-24px-var(--keyboard-inset)-var(--viewport-offset))] chat-panel:max-w-[600px] chat-panel:w-[90vw] chat-panel:rounded-t-3xl chat-panel:rounded-b-4xl chat-panel:shadow-(--shadow-modal)',
              // A phone pans the page up as its keyboard comes in, to reveal
              // the input, and the header would go with it
              'mt-(--viewport-offset) chat-panel:mt-[calc(12px+var(--viewport-offset))]',
              panelMotion,
            )}
          >
            <ChatHeader
              hasMessages={messages.length > 0}
              scrolled={scrollEdges.scrolled}
              onClose={close}
              onClearChat={() => {
                if (
                  !window.confirm(
                    'Hreinsa spjallið?\n\nAllar spurningar og svör hverfa og það er ekki hægt að afturkalla.',
                  )
                )
                  return
                close()
                setTimeout(session.clear, 300)
              }}
            />

            <div
              ref={scrollEdges.ref}
              className="flex-1 overflow-y-auto pt-2 pb-24 flex flex-col"
            >
              {turns.map((turn, index) => {
                const isLastTurn = index === turns.length - 1
                return (
                  // The last turn is at least a screen tall, so its question
                  // can scroll to the top and leave the rest to the answer
                  <div
                    key={turn[0].id}
                    className={clsx(
                      // Positioned for the typing dots, which are held in
                      // place here as the answer's first words arrive
                      'relative flex flex-col shrink-0 mb-4 last:mb-0',
                      isLastTurn && 'min-h-full',
                    )}
                  >
                    {turn.map((message) => {
                      const draft =
                        isLastTurn && holdsLastDraft
                          ? undefined
                          : feedbackDraft(message)
                      return (
                        <Fragment key={message.id}>
                          <ChatMessage
                            message={message}
                            isLastUserMessage={message.id === lastUserMessageId}
                            animate={!idsOnOpen.has(message.id)}
                            leadIn={
                              pages.has(message.id) && (
                                <PageMarker
                                  slugs={pages.get(message.id)!}
                                  current={isCurrent(pages.get(message.id)!)}
                                />
                              )
                            }
                          />
                          {draft && (
                            <FeedbackCard
                              key={draft.id}
                              draft={draft}
                              isOpen={draft.id === openDraft}
                              about={turn[0].metadata?.about}
                              animate={!idsOnOpen.has(message.id)}
                            />
                          )}
                        </Fragment>
                      )
                    })}

                    {isLastTurn && (
                      <>
                        {isAnswering && (
                          // An answer can pause after its first words too,
                          // for a tool it calls then
                          <TypingIndicator
                            awaitingText={isAwaitingText(messages, status)}
                            activity={answerActivity(messages, status)}
                            answerLength={lastAssistantText.length}
                          />
                        )}
                        {unansweredAlert}
                        {status !== 'streaming' && lastMessage && (
                          <MentionedCars
                            lastMessage={lastMessage}
                            animate={animateExtras}
                            onPick={(car) => {
                              track({
                                name: 'chat_car_picked',
                                car: carSlug(car),
                                conversationId: getConversationId(),
                              })
                              picked.current = { car }
                              close()
                            }}
                          />
                        )}
                        {status !== 'streaming' && answerList && listFrom && (
                          <ListAnswerCars
                            list={answerList}
                            underCards={
                              lastMessage !== undefined &&
                              getAnswerCars(lastMessage).length > 0
                            }
                            from={listFrom}
                            animate={animateExtras}
                            onOpen={(filters) => {
                              picked.current = { filters }
                              close()
                            }}
                          />
                        )}
                        {status !== 'streaming' && offersComparison && (
                          <CompareAnswerCars
                            cars={answerComparison}
                            animate={animateExtras}
                          />
                        )}
                        {pendingPage ||
                          (questions.length > 0 && (
                            <QuestionsRoom
                              questions={questions}
                              roomRef={room.ref}
                            />
                          ))}
                      </>
                    )}
                  </div>
                )
              })}
              {turns.length === 0 && unansweredAlert}
              {turns.length === 0 && pendingPage}
            </div>

            {/* Announcing only the finished text keeps a screen reader from
            re-reading the whole message on every token */}
            <div aria-live="polite" className="sr-only">
              {status !== 'streaming' ? lastAssistantText : ''}
            </div>
          </section>

          {composer({
            // Taken away as the panel goes, so they play their exit with it
            // rather than vanishing as the dialog unmounts
            list: leaving ? [] : questions,
            onPick: session.send,
            concealed: !room.inView,
          })}
        </>
      )}
    </Modal>
  )
}

export default ChatModal
