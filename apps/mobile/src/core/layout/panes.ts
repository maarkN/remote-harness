import type { PaneMode } from './width-class'

/**
 * Whether a side pane shows (#653): an inline column unless the user hid it (remembered on the
 * device), an overlay while it is open; never on a phone.
 */
export function paneShown(mode: PaneMode, hidden: boolean, open: boolean): boolean {
  if (mode === 'inline') return !hidden
  if (mode === 'overlay') return open
  return false
}

/**
 * What the pane's toggle (header button, keyboard shortcut) changes: the remembered `hidden` flag
 * of an inline column, the `open` state of an overlay; nothing on a phone.
 */
export function togglePane(
  mode: PaneMode,
  state: { hidden: boolean; open: boolean },
): { hidden: boolean; open: boolean } {
  if (mode === 'inline') return { ...state, hidden: !state.hidden }
  if (mode === 'overlay') return { ...state, open: !state.open }
  return state
}

/** Shows the pane (⌘T asks for the terminal tab of the inspector). */
export function revealPane(
  mode: PaneMode,
  state: { hidden: boolean; open: boolean },
): { hidden: boolean; open: boolean } {
  if (mode === 'inline') return { ...state, hidden: false }
  if (mode === 'overlay') return { ...state, open: true }
  return state
}
