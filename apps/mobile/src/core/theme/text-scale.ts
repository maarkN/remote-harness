/**
 * Large text mode (#645): from this system text scale on (iOS's accessibility sizes start around
 * 1.4; the largest standard size is about 1.24), layouts make room for text instead of cutting it.
 */
export const LARGE_TEXT_SCALE = 1.35

/** How far chrome (special keys, keyboard toolbar triggers) grows with the system text size. */
export const CHROME_MAX_FONT_SCALE = 1.5

export function isLargeText(fontScale: number): boolean {
  return fontScale >= LARGE_TEXT_SCALE
}

/** A text's line limit: twice as many lines in large text mode, so a title wraps instead of cutting. */
export function lineLimit(lines: number | undefined, largeText: boolean): number | undefined {
  if (lines === undefined || lines <= 0 || !largeText) return lines
  return lines * 2
}
