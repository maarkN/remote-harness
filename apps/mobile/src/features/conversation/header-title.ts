import { CHROME_MAX_FONT_SCALE } from '@/core/theme/text-scale'
import { fontSize } from '@/core/theme/tokens'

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

/** JetBrains Mono's line height (hhea ascender 1020, descender 300, no gap, per 1000 units). */
const LINE_HEIGHT = 1.32
/** The screen's name (16 pt) over the session's (12 pt), at 100 % text size. */
const TWO_LINES_HEIGHT = (fontSize.md + fontSize.xs) * LINE_HEIGHT

/** The navigation bar: 56 dp on Android, 44 pt on iOS, 32 pt in a short window (iPhone in landscape). */
export function navigationBarHeight(os: string, shortWindow: boolean): number {
  if (os === 'android') return 56
  return shortWindow ? 32 : 44
}

/**
 * How many lines the title of a screen inside a session takes (#669): its name over the session's
 * while both fit the bar at this text size (chrome text grows to 150 % at most), otherwise one line
 * with both names, so the bar never clips it.
 */
export function titleLines(barHeight: number, fontScale: number): 1 | 2 {
  return TWO_LINES_HEIGHT * Math.min(fontScale, CHROME_MAX_FONT_SCALE) <= barHeight ? 2 : 1
}
