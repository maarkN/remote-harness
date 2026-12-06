import { create } from 'zustand'

/**
 * Keyboard requests to the screens that own the target: focus the composer (⌘L), open the session's
 * More options menu (⌘⇧O) and focus the field of an open find bar (⌘F, #654), as counters so each
 * press counts; plus whether the Keyboard shortcuts sheet (⌘/) is open.
 */
export const useShortcutsStore = create<{
  composerFocus: number
  sessionMenu: number
  findFocus: number
  sheetOpen: boolean
}>(() => ({ composerFocus: 0, sessionMenu: 0, findFocus: 0, sheetOpen: false }))

export function requestComposerFocus(): void {
  useShortcutsStore.setState((s) => ({ composerFocus: s.composerFocus + 1 }))
}

export function requestFindFocus(): void {
  useShortcutsStore.setState((s) => ({ findFocus: s.findFocus + 1 }))
}

export function requestSessionMenu(): void {
  useShortcutsStore.setState((s) => ({ sessionMenu: s.sessionMenu + 1 }))
}

export function setShortcutsSheetOpen(open: boolean): void {
  useShortcutsStore.setState({ sheetOpen: open })
}
