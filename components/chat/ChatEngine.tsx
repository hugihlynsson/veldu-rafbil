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
  const { messages, status, error, sendMessage, setMessages } =
    useChat<ChatMessage>({ transport })
  const [hasRestored, setHasRestored] = useState<boolean>(false)
  const restoredLastId = useRef<string | undefined>(undefined)

  // Nothing can be sent until this is in, as the session is held back until
  // then
  useEffect(() => {
    void readStoredMessages().then((stored) => {
      restoredLastId.current = stored.at(-1)?.id
      if (stored.length > 0) setMessages(stored)
      setHasRestored(true)
    })
  }, [setMessages])

  // Only a finished turn is stored, so a question that failed, or a page
  // closed mid-answer, never opens the chat on an error. Messages change on
  // every streamed chunk too, and each write serialises the whole history.
  // The history as restored is not written back: that would restart its time
  // in storage on every visit, though no one picked it up again.
  useEffect(() => {
    if (
      status === 'ready' &&
      messages.length > 0 &&
      messages.at(-1)?.id !== restoredLastId.current
    ) {
      writeStoredMessages(messages)
    }
  }, [messages, status])

  useEffect(() => {
    if (!hasRestored) return

    const ask = (text: string) => {
      void sendMessage(asQuestion(text, questionMetadata))
    }

    // Counted here rather than in ask, so a retry is not a second question.
    // A question asked past a failed one leaves that one out, so the failed
    // turn is not stored with the next answer.
    const send = (text: string) => {
      if (status === 'error') setMessages(withoutLastTurn(messages))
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
      send,
      retry: () => {
        const text = getMessageText(
          messages.findLast(({ role }) => role === 'user'),
        )
        if (!text) return
        setMessages(withoutLastTurn(messages))
        ask(text)
      },
      clear: () => {
        setMessages([])
        clearStoredMessages()
      },
    })
  }, [
    hasRestored,
    messages,
    status,
    error,
    sendMessage,
    setMessages,
    onChange,
    questionMetadata,
  ])

  return null
}
