import { describe, expect, test } from 'vitest'
import { DEFAULT_KEYBOARD_OFFSET, devicePlatform, keyboardBehavior, keyboardOffset } from './platform'

describe('platform helpers', () => {
  test('reports only phone platforms to the daemon', () => {
    expect(devicePlatform('ios')).toBe('ios')
    expect(devicePlatform('android')).toBe('android')
    expect(devicePlatform('web')).toBeUndefined()
  })

  test('pads for the keyboard on iOS and lets Android resize the window', () => {
    expect(keyboardBehavior('ios')).toBe('padding')
    expect(keyboardBehavior('android')).toBeUndefined()
  })

  test('the keyboard offset is where the parent view starts on screen', () => {
    expect(keyboardOffset(106.4)).toBe(106)
    expect(keyboardOffset(null)).toBe(DEFAULT_KEYBOARD_OFFSET)
    expect(keyboardOffset(Number.NaN)).toBe(DEFAULT_KEYBOARD_OFFSET)
  })
})
