/** An icon button in the navigation bar: a 20 pt icon with 6 pt of padding. */
export const HEADER_ACTION_SIZE = 32
/** Between the bar's actions, so their touch areas don't run into each other (#648). */
export const HEADER_ACTION_GAP = 12
/** The session title grows with the bar up to this, a readable line on the widest iPad bar (#651). */
export const HEADER_TITLE_MAX = 520
/** Where a custom title starts: after the back button and its margin. */
const TITLE_START = 72
/** The bar's trailing margin and 12 pt or more between the title and the first action. */
const TRAILING = 32

/**
 * The widest the session title may be in a bar `barWidth` wide with `actions` icon buttons on the
 * right, so it never runs under them; the native bar does not clip a custom title.
 */
export function headerTitleMaxWidth(barWidth: number, actions: number): number {
  const actionsWidth = actions * HEADER_ACTION_SIZE + Math.max(0, actions - 1) * HEADER_ACTION_GAP
  return Math.max(0, Math.min(HEADER_TITLE_MAX, barWidth - TITLE_START - TRAILING - actionsWidth))
}
