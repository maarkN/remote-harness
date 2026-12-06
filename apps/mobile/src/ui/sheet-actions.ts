import { createContext, useContext, useId, useLayoutEffect } from 'react'

/** An editor's Cancel and confirm action, drawn in the top bar of the sheet it sits in (#650). */
export type SheetActions = {
  confirmLabel: string
  canConfirm: boolean
  busy?: boolean
  /** Unsaved text: closing or cancelling asks to discard it first. */
  dirty: boolean
  onConfirm: () => void
  onCancel: () => void
}

/** Provided by `Sheet`: where its forms register their actions. */
export const SheetActionsContext = createContext<((id: string, actions: SheetActions | null) => void) | null>(
  null,
)

/**
 * Puts a form's Cancel (leading) and confirm action (trailing) in the top bar of the sheet it is in,
 * and makes closing the sheet ask before dropping unsaved text. `null` while the form shows no
 * actions (another page of the sheet). Returns whether a sheet draws them: outside a sheet the form
 * keeps its own buttons.
 */
export function useSheetActions(actions: SheetActions | null): boolean {
  const register = useContext(SheetActionsContext)
  const id = useId()
  // Every render: the sheet keeps the latest callbacks and redraws only when what it shows changed.
  useLayoutEffect(() => {
    register?.(id, actions)
  })
  useLayoutEffect(() => () => register?.(id, null), [register, id])
  return register !== null && actions !== null
}
