import { describe, expect, test } from 'vitest'
import { CHROME_MAX_FONT_SCALE, isLargeText, LARGE_TEXT_SCALE, lineLimit } from './text-scale'
import { fontSize } from './tokens'

describe('type scale', () => {
  test('platform sizes: body at 16 pt, nothing under 12 pt, steps grow', () => {
    expect(fontSize).toEqual({ xs: 12, sm: 13, md: 16, lg: 18, xl: 22, xxl: 28 })
    const sizes = Object.values(fontSize)
    expect(Math.min(...sizes)).toBe(12)
    expect([...sizes].sort((a, b) => a - b)).toEqual(sizes)
  })
})

describe('isLargeText', () => {
  test('starts at the accessibility sizes', () => {
    expect(isLargeText(1)).toBe(false)
    expect(isLargeText(1.24)).toBe(false) // iOS xxxLarge, the largest standard size
    expect(isLargeText(LARGE_TEXT_SCALE)).toBe(true)
    expect(isLargeText(3.12)).toBe(true) // iOS AX5
  })

  test('chrome is capped above the large text threshold', () => {
    expect(CHROME_MAX_FONT_SCALE).toBeGreaterThan(LARGE_TEXT_SCALE)
  })
})

describe('lineLimit', () => {
  test('keeps the limit at regular sizes', () => {
    expect(lineLimit(1, false)).toBe(1)
    expect(lineLimit(3, false)).toBe(3)
  })

  test('doubles it in large text mode', () => {
    expect(lineLimit(1, true)).toBe(2)
    expect(lineLimit(2, true)).toBe(4)
  })

  test('no limit stays no limit (0 means unlimited in React Native)', () => {
    expect(lineLimit(undefined, true)).toBeUndefined()
    expect(lineLimit(0, true)).toBe(0)
  })
})
