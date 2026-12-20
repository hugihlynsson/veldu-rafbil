import { useEffect, useRef, useState } from 'react'

// The delay in `--animate-activity-in`: a line gone sooner was never seen
const SHOW_AFTER_MS = 250
// Long enough to read, since most calls return in well under a second
const HOLD_MS = 1500

/**
 * The line saying what an answer is waiting on, held once seen for long
 * enough to read, unless more of the answer arrives first, which is what the
 * reader was waiting for. `line` stays after it ends, for its fade out.
 */
const useHeldActivity = (
  activity: string | null,
  answerLength: number,
): { line: string | null; showing: boolean } => {
  const [line, setLine] = useState(activity)
  const [held, setHeld] = useState(activity !== null)
  const [lengthAtStart, setLengthAtStart] = useState(answerLength)
  if (activity && (activity !== line || !held)) {
    setLine(activity)
    setHeld(true)
    setLengthAtStart(answerLength)
  }

  const since = useRef(0)
  useEffect(() => {
    if (activity) since.current = performance.now()
  }, [activity])

  // In the same render as the text, which would otherwise push the line down
  // a line before it went
  const textArrived = answerLength !== lengthAtStart

  useEffect(() => {
    if (activity || !held) return
    const seenFor = performance.now() - since.current - SHOW_AFTER_MS
    const release = textArrived || seenFor <= 0 ? 0 : HOLD_MS - seenFor
    const timer = setTimeout(() => setHeld(false), release)
    return () => clearTimeout(timer)
  }, [activity, held, textArrived])

  return { line, showing: held && (activity !== null || !textArrived) }
}

export default useHeldActivity
