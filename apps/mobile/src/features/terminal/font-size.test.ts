import { describe, expect, test } from 'vitest'
import { TERMINAL_FONT_MAX, TERMINAL_FONT_MIN, terminalFontSize } from './font-size'

describe('terminalFontSize (#669)', () => {
  test('fits the columns in the width, rounded down to 0.1 px', () => {
    // iPhone in landscape (874 pt): 80 columns of 0.6 em in 866 px.
    expect(terminalFontSize(874, 80)).toBe(14)
    expect(terminalFontSize(608, 80)).toBe(12.5)
  })

  test('never under 10 px: a wide pane scrolls instead', () => {
    // iPhone in portrait (402 pt) with an 80-column pane used to get 8.2 px.
    expect(terminalFontSize(402, 80)).toBe(TERMINAL_FONT_MIN)
    expect(terminalFontSize(402, 200)).toBe(TERMINAL_FONT_MIN)
    // The tablet inspector's narrowest column.
    expect(terminalFontSize(280, 80)).toBe(TERMINAL_FONT_MIN)
  })

  test('never over 14 px, also for a narrow pane or before the size is known', () => {
    expect(terminalFontSize(402, 40)).toBe(TERMINAL_FONT_MAX)
    expect(terminalFontSize(402, 0)).toBe(TERMINAL_FONT_MAX)
  })
})
