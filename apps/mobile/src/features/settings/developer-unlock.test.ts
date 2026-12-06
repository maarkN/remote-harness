import { describe, expect, test } from 'vitest'
import {
  countTap,
  DEVELOPER_TAP_GAP_MS,
  DEVELOPER_TAPS,
  showDeveloperDetails,
  type TapCount,
} from './developer-unlock'

describe('developer mode', () => {
  test('seven quick taps toggle it, and the count starts over', () => {
    let state: TapCount | null = null
    let toggled = false
    for (let i = 0; i < DEVELOPER_TAPS; i++) {
      const result = countTap(state, 1_000 + i * 300)
      state = result.next
      toggled = result.toggled
      if (i < DEVELOPER_TAPS - 1) expect(toggled).toBe(false)
    }
    expect(toggled).toBe(true)
    expect(countTap(state, 4_000).next.count).toBe(1)
  })

  test('a pause starts a new count', () => {
    const first = countTap(null, 0)
    const second = countTap(first.next, 200)
    expect(second.next.count).toBe(2)
    expect(countTap(second.next, 200 + DEVELOPER_TAP_GAP_MS + 1).next.count).toBe(1)
  })

  test('details show in developer mode, development builds and on the development channel', () => {
    expect(showDeveloperDetails(false, false, 'production')).toBe(false)
    expect(showDeveloperDetails(true, false, 'production')).toBe(true)
    expect(showDeveloperDetails(false, true, 'production')).toBe(true)
    expect(showDeveloperDetails(false, false, 'development')).toBe(true)
  })
})
