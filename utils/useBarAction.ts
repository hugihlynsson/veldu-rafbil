import { useEffect, useEffectEvent, useState } from 'react'

import type { BarAction } from '@/components/filters/FilterSuggestions'

const noAction: BarAction = { text: '', filter: null }

// The longest a send waits on the suggestions before it goes to the chat:
// past the route's own timeout, for a chunk that never arrives
const READ_WAIT = 2_000

/**
 * What the chat bar's button does with the text in it, as the filter
 * suggestions have read it: narrow the list where they found a filter, and
 * otherwise ask the chat. They read a moment behind the typing, so text sent
 * before they have read it waits for them, and goes to the chat should they
 * not have by READ_WAIT. Typing again calls the wait off.
 *
 * `reading` is whether there are suggestions to wait for at all, and `send`
 * is given the action to take, which is `noAction`'s ask when the wait ran out.
 */
export default function useBarAction(
  reading: boolean,
  send: (action: BarAction) => void,
) {
  const [action, setAction] = useState<BarAction>(noAction)
  const [waitingFor, setWaitingFor] = useState<string | null>(null)

  const sendUnread = useEffectEvent(() => {
    setWaitingFor(null)
    send(noAction)
  })
  useEffect(() => {
    if (waitingFor === null) return
    const timer = setTimeout(sendUnread, READ_WAIT)
    return () => clearTimeout(timer)
  }, [waitingFor])

  return {
    action,
    /** A send is waiting, so the suggestions keep reading, input left or not */
    waiting: waitingFor !== null,
    submit: (text: string) => {
      if (reading && action.text !== text) setWaitingFor(text)
      else send(action)
    },
    cancel: () => setWaitingFor(null),
    /** The suggestions' reading of the text, as they report each one */
    onRead: (next: BarAction) => {
      setAction(next)
      if (waitingFor !== null && next.text === waitingFor) {
        setWaitingFor(null)
        send(next)
      }
    },
  }
}
