/** Vertical padding of the prompt field (top + bottom). */
const PADDING = 16
/** One line of prompt text at the default size: 16 pt JetBrains Mono at 1.32 em. */
const LINE = 21.12

/** One line of the prompt field at the default text size, padding included. */
export const COMPOSER_MIN_HEIGHT = Math.ceil(PADDING + LINE)
/** The field stops growing here and scrolls its content (at least three lines at any text size). */
export const COMPOSER_MAX_HEIGHT = 140

/**
 * Height of the prompt field. React Native's multiline input keeps its last height when the value is
 * cleared from code (after a send), so an empty field always gets one line instead of trusting the
 * stale content size. `extra` is what the reported content height leaves out: on iOS it includes the
 * padding but not the borders; on Android it includes both. `fontScale` is the system text size, so
 * one line (and the three-line maximum) grows with Dynamic Type (#645).
 */
export function composerHeight(
  value: string,
  contentHeight: number | null,
  extra = 0,
  fontScale = 1,
): number {
  const line = LINE * Math.max(1, fontScale)
  const min = Math.ceil(PADDING + line) + extra
  const max = Math.max(COMPOSER_MAX_HEIGHT, Math.ceil(PADDING + 3 * line) + extra)
  if (value.length === 0 || contentHeight === null || contentHeight <= 0) return min
  return Math.min(max, Math.max(min, Math.ceil(contentHeight) + extra))
}
