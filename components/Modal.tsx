'use client'

import type { ReactNode } from 'react'
import React, {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import clsx from 'clsx'

import { getInputModality } from '@/utils/inputModality'
import lockBodyScroll from '@/utils/lockBodyScroll'

/**
 * How long the leave animation gets before the dialog actually closes. The
 * leave transitions are shorter, since they only start once React re-renders.
 */
const LEAVE_MS = 300

type State = 'initializing' | 'visible' | 'leaving'

/**
 * The enter and leave of the panel inside, the same for every modal. It
 * transitions `translate` rather than `transform`: Tailwind v4 sets the
 * individual property, which a transform transition never reaches.
 */
export const panelMotion =
  'opacity-0 translate-y-6 transition-[opacity,translate] duration-300 ease-in-cubic group-data-[state=visible]/modal:opacity-100 group-data-[state=visible]/modal:translate-y-0 group-data-[state=visible]/modal:ease-out-cubic group-data-[state=leaving]/modal:duration-200'

/** A panel that rises from the bottom on a phone and stands centred above */
export const sheetPanel = clsx(
  'z-1 flex flex-col rounded-t-sheet bg-surface w-screen max-w-[400px] max-h-[85dvh] overflow-hidden shadow-(--shadow-sheet)',
  panelMotion,
  'sheet-panel:rounded-modal sheet-panel:max-w-[640px] sheet-panel:max-h-[calc(100dvh-4rem)]',
)

type ReturnFocus = 'always' | 'keyboard'

// Closing is what hands focus back to whatever opened the dialog
const closeDialog = (
  dialog: HTMLDialogElement | null,
  returnFocus: ReturnFocus,
) => {
  dialog?.close()
  if (returnFocus === 'always' || getInputModality() === 'keyboard') return
  if (document.activeElement instanceof HTMLElement) {
    document.activeElement.blur()
  }
}

interface Modal {
  /** Animates out, then closes and unmounts */
  close: () => void
  /** From close until it unmounts, so what stands inside can leave with it */
  leaving: boolean
}

interface Props {
  /** id of the heading inside that names this dialog */
  labelledBy: string
  /** Called once the leave animation has finished and the dialog is closed */
  onDone: () => void
  /**
   * Focused after open. Without one, showModal() lands on the close button,
   * which a keyboard wants to start from and a tap would only see ringed, so
   * after a tap or a click the dialog itself takes focus instead
   */
  initialFocusRef?: React.RefObject<HTMLElement | null>
  /**
   * Who gets focus handed back on close. `keyboard` lets it go after a tap or
   * a click, where it would only ring whatever was tapped to open the dialog
   */
  returnFocus?: ReturnFocus
  /** Layout and backdrop for this particular dialog */
  className?: string
  children: (modal: Modal) => ReactNode
}

/**
 * A real <dialog>, so that Escape, the backdrop and the focus trap are the
 * browser's job, wrapped in the animation it does not do on its own.
 */
const Modal: React.FunctionComponent<Props> = ({
  labelledBy,
  onDone,
  initialFocusRef,
  returnFocus = 'always',
  className,
  children,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const unlockBodyScroll = useRef<(() => void) | null>(null)
  const [state, setState] = useState<State>('initializing')

  // Layout rather than passive: a phone raises the keyboard only for a focus
  // inside the tap that asked for it, and passive effects run after the event
  useLayoutEffect(() => {
    const dialog = dialogRef.current
    const unlock = lockBodyScroll()
    unlockBodyScroll.current = unlock
    dialog?.showModal()
    // preventScroll: the dialog is fixed, and scrolling to it moves the list
    const initialFocus =
      initialFocusRef?.current ??
      (getInputModality() === 'keyboard' ? null : dialog)
    initialFocus?.focus({ preventScroll: true })
    // A frame with the enter styles gives the transition something to move from
    const timer = setTimeout(() => setState('visible'), 1)
    return () => {
      clearTimeout(timer)
      unlock()
      // Unmounted while open, as the car sheet is by the browser's back:
      // closing still hands focus back. Once the leave has closed it, a no-op.
      if (dialog?.open) closeDialog(dialog, returnFocus)
    }
    // Once, on mount: a ref object keeps its identity across renders, and
    // a dialog's returnFocus is written once
  }, [initialFocusRef, returnFocus])

  // Before unmount, so focus is handed back as the dialog goes
  const finishClosing = useEffectEvent(() => {
    closeDialog(dialogRef.current, returnFocus)
    onDone()
  })

  // Here rather than in close: the children are handed close during render,
  // so it reads no ref, and a second close while leaving finishes once
  useEffect(() => {
    if (state !== 'leaving') return
    // As the leave starts, so the page is in place to scroll and to take
    // focus by the time the dialog is gone
    unlockBodyScroll.current?.()
    const timer = setTimeout(finishClosing, LEAVE_MS)
    return () => clearTimeout(timer)
  }, [state])

  const close = () => setState('leaving')

  return (
    // <dialog>: the click is backdrop dismissal, Escape is handled by onCancel
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <dialog
      ref={dialogRef}
      data-state={state}
      aria-labelledby={labelledBy}
      tabIndex={-1}
      className={clsx(
        'group/modal hidden open:flex outline-none fixed inset-0 m-0 h-full w-full max-h-none max-w-none border-0 bg-transparent p-0 justify-center',
        'backdrop:bg-transparent backdrop:transition-[background-color] backdrop:duration-300 data-[state=leaving]:backdrop:duration-200 data-[state=leaving]:backdrop:delay-50',
        className,
      )}
      onCancel={(event) => {
        // Escape: animate out rather than letting the browser close instantly
        event.preventDefault()
        close()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) close()
      }}
    >
      {children({ close, leaving: state === 'leaving' })}
    </dialog>
  )
}

export default Modal
