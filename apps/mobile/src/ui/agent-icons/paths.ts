/**
 * Claude Code's glyph in the 24 box, kept apart from the component so `scripts/icons.mts` draws the
 * same one on the Live Activity badge. A neutral placeholder like the other agents' (see README):
 * three crossing strokes, the glyph of the README banner's Claude chip, never Anthropic's spark,
 * which App Review guideline 5.2.1 forbids without permission (#723). Stroked, not filled.
 */
export const CLAUDE_PATH = 'M4 12 H20 M8 5.07 L16 18.93 M8 18.93 L16 5.07'

/** Stroke width of `CLAUDE_PATH` in the 24 box (the banner's `r / 3.4`, with r = 8). */
export const CLAUDE_STROKE_WIDTH = 2.35
