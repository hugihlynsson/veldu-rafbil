import { type RefObject, useEffect } from 'react'

import { holdSheetPanel } from './carSheet'
import { stretchOverscroll } from './stretchOverscroll'

/**
 * Held by the sheet for its panel, which scrolls in the page's place while it
 * is open, the page being locked: how far down it is read is the panel's
 * scroll, and a bounce at its top stretches the photo.
 */
export default function useSheetPanel(panelRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const panel = panelRef.current
    if (!panel) return
    const release = holdSheetPanel(panel)
    const unstretch = stretchOverscroll(panel)
    return () => {
      unstretch()
      release()
    }
  }, [panelRef])
}
