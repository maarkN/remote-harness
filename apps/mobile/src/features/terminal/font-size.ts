/** Never smaller (#669): a pane too wide for it scrolls sideways, and pinching zooms. */
export const TERMINAL_FONT_MIN = 10
export const TERMINAL_FONT_MAX = 14
/** The page's padding on each side of the terminal, in CSS px (`scripts/build-xterm-html.mts`). */
export const TERMINAL_PADDING = 4
/** A Menlo cell is about 0.6 em wide. */
const CELL_WIDTH = 0.6

/**
 * The font size, in CSS px rounded down to 0.1, that fits `cols` columns in a mirror `width` wide,
 * within `TERMINAL_FONT_MIN`–`TERMINAL_FONT_MAX`.
 */
export function terminalFontSize(width: number, cols: number): number {
  if (cols <= 0) return TERMINAL_FONT_MAX
  const fit = Math.floor(((width - 2 * TERMINAL_PADDING) / (cols * CELL_WIDTH)) * 10) / 10
  return Math.max(TERMINAL_FONT_MIN, Math.min(TERMINAL_FONT_MAX, fit))
}
