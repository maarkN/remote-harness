import { describe, expect, test } from 'vitest'
import { HEADER_TITLE_MAX, headerTitleMaxWidth, navigationBarHeight, titleLines } from './header-title'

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

describe('titleLines (#669)', () => {
  test('two lines in a regular iOS bar up to a little larger text', () => {
    expect(titleLines(44, 1)).toBe(2)
    expect(titleLines(44, 1.18)).toBe(2)
    expect(titleLines(44, 1.24)).toBe(1)
    expect(titleLines(44, 3)).toBe(1)
  })

  test('one line in the short bar of an iPhone in landscape', () => {
    expect(titleLines(navigationBarHeight('ios', true), 1)).toBe(1)
  })

  test('two lines in the Android toolbar, even at the 150 % cap', () => {
    expect(titleLines(navigationBarHeight('android', false), 1)).toBe(2)
    expect(titleLines(navigationBarHeight('android', false), 2)).toBe(2)
  })

  test('bar heights', () => {
    expect(navigationBarHeight('ios', false)).toBe(44)
    expect(navigationBarHeight('ios', true)).toBe(32)
    expect(navigationBarHeight('android', true)).toBe(56)
  })
})
