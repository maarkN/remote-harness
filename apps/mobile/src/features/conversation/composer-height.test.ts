import { describe, expect, test } from 'vitest'
import { COMPOSER_MAX_HEIGHT, COMPOSER_MIN_HEIGHT, composerHeight } from './composer-height'

describe('composerHeight', () => {
  test('an empty field is one line, whatever the last content size', () => {
    expect(composerHeight('', 120)).toBe(COMPOSER_MIN_HEIGHT)
    expect(composerHeight('', 120, 2)).toBe(COMPOSER_MIN_HEIGHT + 2)
    expect(composerHeight('', null)).toBe(COMPOSER_MIN_HEIGHT)
  })

  test('follows the content and adds what it leaves out', () => {
    expect(composerHeight('a\nb\nc', 76.4)).toBe(77)
    expect(composerHeight('a\nb\nc', 76, 2)).toBe(78)
  })

  test('clamps between one line and the maximum', () => {
    expect(composerHeight('a', 20)).toBe(COMPOSER_MIN_HEIGHT)
    expect(composerHeight('a', 36, 2)).toBe(composerHeight('', 36, 2))
    expect(composerHeight('long', 900, 2)).toBe(COMPOSER_MAX_HEIGHT)
  })

  test('unknown size falls back to one line', () => {
    expect(composerHeight('a', null)).toBe(COMPOSER_MIN_HEIGHT)
    expect(composerHeight('a', 0)).toBe(COMPOSER_MIN_HEIGHT)
  })

  test('one line fits 16 pt text with its padding', () => {
    expect(COMPOSER_MIN_HEIGHT).toBe(38)
  })

  test('grows with the system text size (#645)', () => {
    // iOS AX5 (about 3.12): one line of 50 pt text, up to three lines before scrolling.
    expect(composerHeight('', null, 2, 3.12)).toBe(84)
    expect(composerHeight('a', 40, 2, 3.12)).toBe(84)
    expect(composerHeight('long', 900, 2, 3.12)).toBe(216)
    expect(composerHeight('a\nb', 150, 2, 3.12)).toBe(152)
    // Smaller than the default never shrinks the field.
    expect(composerHeight('', null, 0, 0.8)).toBe(COMPOSER_MIN_HEIGHT)
  })
})
