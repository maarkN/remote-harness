import { fontSize, space } from '@/core/theme/tokens'

/** JetBrains Mono advances every glyph (all weights) by 600 of its 1000 units per em. */
const MONO_ADVANCE = 0.6
/** Around a compact button's label: its padding (`space.md`) and 1 pt border on each side. */
const BUTTON_CHROME = 2 * (space.md + 1)
/** Between the answers in a row. */
const ANSWER_GAP = space.md

/**
 * Whether the answers (Deny · Always · Allow) fit side by side in a row `width` wide, as equal
 * buttons with the label on one line at the system text scale. They don't in the iPad sidebar in
 * Portuguese or Spanish ("Permitir" broke as "Permiti / r"); like an alert's buttons, they then
 * stack. An unmeasured row (`width` 0) counts as fitting.
 */
export function answersFit(width: number, labels: readonly string[], fontScale: number): boolean {
  if (width <= 0 || labels.length === 0) return true
  const button = (width - ANSWER_GAP * (labels.length - 1)) / labels.length
  const longest = Math.max(...labels.map((label) => [...label].length))
  return longest * MONO_ADVANCE * fontSize.sm * fontScale <= button - BUTTON_CHROME
}
