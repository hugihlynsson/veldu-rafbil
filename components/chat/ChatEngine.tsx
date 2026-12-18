'use client'

import { useEffect, useRef, useState } from 'react'
import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport, type ChatStatus } from 'ai'
import {
  getMessageText,
  withoutLastTurn,
  type ChatMessage,
} from '@/modules/chat/message'
import { trimHistory } from '@/modules/chat/request'
import {
  clearStoredMessages,
  getConversationId,
  readStoredMessages,
  writeStoredMessages,
} from '@/utils/chatStorage'
import { track } from '@/utils/track'

// The stored conversation grows without end, and the route refuses one past
// its bounds whole, so what is sent is cut to fit the way the route cuts it
const transport = new DefaultChatTransport<ChatMessage>({
  prepareSendMessagesRequest: ({ body, messages }) => ({
    body: {
      ...body,
      messages: trimHistory(messages),
      conversationId: getConversationId(),
    },
  }),
})

const asQuestion = (text: string, metadata: ChatMessage['metadata']) => ({
  role: 'user' as const,
  parts: [{ type: 'text' as const, text }],
  ...(metadata && { metadata }),
})

export interface ChatSession {
  messages: ChatMessage[]
  status: ChatStatus
  error: Error | undefined
  /** The last answer stopped short without an error */
  interrupted: boolean
  send: (text: string) => void
  retry: () => void
  clear: () => void
}

interface Props {
  /** Called once the stored conversation is in, and on every change after */
  onChange: (session: ChatSession) => void
  /** Sent with each question: the page it was asked on, where that matters */
  questionMetadata?: ChatMessage['metadata']
}

/**
 * The conversation, apart from the bar so the AI SDK loads once it is used.
 * Read through utils/useConversation, which renders it.
 */
export default function ChatEngine({ onChange, questionMetadata }: Props) {
  // Read live by send, which may come from a render before the failure
  const failedTurn = useRef<boolean>(false)
  const [interrupted, setInterrupted] = useState<boolean>(false)

  // Only a finished answer is stored, so a question that failed, an answer cut
  // short, or a page closed mid-answer never opens the chat on an error. The
  // status alone cannot tell: it is back at ready after an abort, and after a
  // stream that closed before its finish. Stored once rather than on every
  // streamed chunk, as each write serialises the whole history.
  const { messages, status, error, sendMessage, setMessages, clearError } =
    useChat<ChatMessage>({
      transport,
      onFinish: ({ messages, isAbort, isError, finishReason }) => {
        const finished =
          !isAbort &&
          !isError &&
          finishReason !== undefined &&
          finishReason !== 'interrupted' &&
          finishReason !== 'error'
        failedTurn.current = !finished
        setInterrupted(!finished && !isError)
        if (finished) writeStoredMessages(messages)
      },
    })
  const [hasRestored, setHasRestored] = useState<boolean>(false)

  // Nothing can be sent until this is in, as the session is held back until
  // then. It is not written back: that would restart its time in storage on
  // every visit, though no one picked it up again.
  useEffect(() => {
    void readStoredMessages().then((stored) => {
      if (stored.length > 0) setMessages(stored)
      setHasRestored(true)
    })
  }, [setMessages])

  useEffect(() => {
    if (!hasRestored) return

    const ask = (text: string, metadata = questionMetadata) => {
      failedTurn.current = false
      setInterrupted(false)
      void sendMessage(asQuestion(text, metadata))
    }

    // Counted here rather than in ask, so a retry is not a second question.
    // A question asked past a failed one leaves that one out, so the failed
    // turn is not stored with the next answer.
    const send = (text: string) => {
      if (failedTurn.current) setMessages(withoutLastTurn)
      ask(text)
      track({
        name: 'chat_question_sent',
        conversationId: getConversationId(),
      })
    }

    onChange({
      messages,
      status,
      error,
      interrupted,
      send,
      // Asked again about the page it was first asked on, wherever the reader
      // is now
      retry: () => {
        const question = messages.findLast(({ role }) => role === 'user')
        const text = getMessageText(question)
        if (!text) return
        setMessages(withoutLastTurn(messages))
        ask(text, question?.metadata)
      },
      clear: () => {
        failedTurn.current = false
        setInterrupted(false)
        clearError()
        setMessages([])
        clearStoredMessages()
      },
    })
  }, [
    hasRestored,
    messages,
    status,
    error,
    interrupted,
    sendMessage,
    setMessages,
    clearError,
    onChange,
    questionMetadata,
  ])

  return null
}
