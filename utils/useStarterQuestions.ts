import { useState } from 'react'

import { getRandomSuggestions } from '@/modules/chat/suggestions'

const draw = (starters: ReadonlyArray<string>) =>
  getRandomSuggestions(starters, 3)

/**
 * Three of the questions offered to start a chat on, drawn again each time
 * the bar is focused. None until then, as a draw on the server would not be
 * the browser's. Focus can outlive the page, as on a mouse's back button, so
 * a new page's starters are drawn from at once rather than on the next focus.
 */
export default function useStarterQuestions(starters: ReadonlyArray<string>) {
  const [questions, setQuestions] = useState<ReadonlyArray<string>>([])
  const [drawnFrom, setDrawnFrom] = useState(starters)
  if (starters !== drawnFrom) {
    setDrawnFrom(starters)
    setQuestions(draw(starters))
  }

  return { questions, redraw: () => setQuestions(draw(starters)) }
}
