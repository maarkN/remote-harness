import { describe, expect, test } from 'vitest'
import { HEADER_TITLE_MAX, headerTitleMaxWidth } from './header-title'

describe('headerTitleMaxWidth', () => {
  test('leaves the actions room on a phone', () => {
    // iPhone 17 Pro: 402 pt, mute · terminal · more.
    expect(headerTitleMaxWidth(402, 3)).toBe(178)
    // iPhone SE: 375 pt.
    expect(headerTitleMaxWidth(375, 3)).toBe(151)
  })

  test('grows with the bar, up to the maximum (#651)', () => {
    // iPad 11" detail pane beside the sidebar: 834 − 340 pt.
    expect(headerTitleMaxWidth(494, 4)).toBe(226)
    expect(headerTitleMaxWidth(1180, 4)).toBe(HEADER_TITLE_MAX)
  })

  test('never negative', () => {
    expect(headerTitleMaxWidth(100, 4)).toBe(0)
  })
})
