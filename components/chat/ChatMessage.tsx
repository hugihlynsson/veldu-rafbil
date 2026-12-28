'use client'

import React from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import type { ChatMessage as Message } from '@/modules/chat/message'
import {
  leavesSite,
  sellerLinkCars,
  sitePath,
} from '@/modules/chat/answerLinks'
import { trackEvent } from 'fathom-client'
import { track } from '@/utils/track'
import { rememberListSearch } from '@/utils/listReturn'
import rehypeWords from '@/modules/chat/rehypeWords'
import prefersReducedMotion from '@/utils/prefersReducedMotion'
import useShrinkwrap from '@/utils/useShrinkwrap'
import useWordReveal from '@/utils/useWordReveal'
import clsx from 'clsx'

interface Props {
  message: Message
  isLastUserMessage: boolean
  animate: boolean
  /** Over the message and scrolled into view with it, as the page a
   * question brings into the conversation is */
  leadIn?: React.ReactNode
}

const ChatMessage: React.FunctionComponent<Props> = ({
  message,
  isLastUserMessage,
  animate,
  leadIn,
}) => {
  const ref = useRef<HTMLDivElement>(null)
  // As it was on arrival: a question scrolls into view once, and not again
  // when a later one makes it the last no longer
  const [scrollsOnArrival] = useState(isLastUserMessage)
  // Only an answer arriving now: one already there when the chat opened is
  // shown whole
  const { ref: answerRef, enabled: revealsWords } =
    useWordReveal<HTMLDivElement>(animate)

  useEffect(() => {
    if (scrollsOnArrival) {
      ref.current?.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start',
      })
    }
  }, [scrollsOnArrival])

  const isUser = message.role === 'user'
  const sellerCars = sellerLinkCars(message.parts ?? [])

  return (
    <div
      ref={ref}
      className={clsx(
        'flex flex-col mb-4 scroll-mt-5 last:mb-0 px-5',
        animate && 'animate-message-in',
        isUser ? 'items-end' : 'items-start',
      )}
    >
      {leadIn}
      {isUser ? (
        <Question
          text={message.parts
            .map((part) => (part.type === 'text' ? part.text : ''))
            .join('')}
        />
      ) : (
        <div
          ref={answerRef}
          className="message-content w-full text-sm leading-normal wrap-break-word text-tint"
        >
          {message.parts?.map((part, index) =>
            part.type === 'text' ? (
              <ReactMarkdown
                key={index}
                remarkPlugins={[remarkGfm]}
                rehypePlugins={
                  revealsWords ? [[rehypeWords, { part: index }]] : []
                }
                components={{
                  a: ({ href, title, children }) => {
                    const path = sitePath(href)
                    // A plain link would reload the page, and the chat
                    // with it, cutting off an answer still streaming
                    if (path) {
                      return (
                        <Link
                          href={path}
                          title={title}
                          onClick={() => {
                            if (window.location.pathname === '/') {
                              rememberListSearch(window.location.search)
                            }
                          }}
                        >
                          {children}
                        </Link>
                      )
                    }
                    return leavesSite(href) ? (
                      <a
                        href={href}
                        title={title}
                        target="_blank"
                        rel="noopener"
                        onClick={() => {
                          const car = href && sellerCars.get(href)
                          if (!car) return
                          trackEvent('Seller clicked')
                          track({ name: 'seller_clicked', car, source: 'chat' })
                        }}
                      >
                        {children}
                        <span className="sr-only"> (opnast í nýjum flipa)</span>
                      </a>
                    ) : (
                      <a href={href} title={title}>
                        {children}
                      </a>
                    )
                  },
                  table: ({ children }) => (
                    <div className="table-wrapper">
                      <table>{children}</table>
                    </div>
                  ),
                }}
              >
                {part.text}
              </ReactMarkdown>
            ) : null,
          )}
        </div>
      )}
    </div>
  )
}

// Plain text, as typed: a question is not run through markdown, which also
// keeps what renders the same text the bubble is measured from
const Question: React.FunctionComponent<{ text: string }> = ({ text }) => {
  const ref = useShrinkwrap<HTMLDivElement>(text)

  return (
    <div
      ref={ref}
      className="max-w-[90%] px-3.5 py-2.5 rounded-2xl text-sm leading-normal whitespace-pre-line wrap-break-word bg-sky text-on-sky"
    >
      {text}
    </div>
  )
}

export default ChatMessage
