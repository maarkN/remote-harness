import { describe, expect, test } from 'vitest'
import { type IconApplyInput, iconToApply, isAppIconPreference, resolveAppIconName } from './app-icon'

describe('iconToApply', () => {
  const base: IconApplyInput = {
    restored: true,
    preference: 'matchTheme',
    family: 'dracula',
    current: 'Light',
    requested: undefined,
  }

  test('nothing before the saved preferences are read, whatever the defaults resolve to', () => {
    expect(iconToApply({ ...base, restored: false })).toBeUndefined()
    expect(
      iconToApply({ ...base, restored: false, preference: 'original', current: 'Dracula' }),
    ).toBeUndefined()
  })

  test('nothing when the icon already showing is the target (opening the app unchanged)', () => {
    expect(iconToApply({ ...base, preference: 'mocha', current: 'Mocha' })).toBeUndefined()
    expect(iconToApply({ ...base, preference: 'original', current: null })).toBeUndefined()
    expect(iconToApply({ ...base, current: 'Dracula' })).toBeUndefined()
  })

  test('the target when it differs from the current icon', () => {
    expect(iconToApply(base)).toBe('Dracula')
    expect(iconToApply({ ...base, preference: 'original' })).toBeNull()
    expect(iconToApply({ ...base, preference: 'latte' })).toBe('Latte')
  })

  test('Remote Harness keeps the original icon; an alternate one left from before goes back once (#665)', () => {
    expect(iconToApply({ ...base, family: 'remoteHarness', current: null })).toBeUndefined()
    expect(iconToApply({ ...base, family: 'remoteHarness', current: 'Light' })).toBeNull()
  })

  test('never asks twice for the same icon in one launch', () => {
    expect(iconToApply({ ...base, requested: 'Dracula' })).toBeUndefined()
    expect(iconToApply({ ...base, preference: 'original', requested: null })).toBeUndefined()
    expect(iconToApply({ ...base, preference: 'latte', requested: 'Dracula' })).toBe('Latte')
  })
})

describe('resolveAppIconName (#667)', () => {
  test('original is always the default icon, whatever the family', () => {
    expect(resolveAppIconName('original', 'dracula')).toBeNull()
    expect(resolveAppIconName('original', 'catppuccin')).toBeNull()
  })

  test('matchTheme gives one icon per family, never one per half', () => {
    expect(resolveAppIconName('matchTheme', 'remoteHarness')).toBeNull()
    expect(resolveAppIconName('matchTheme', 'catppuccin')).toBe('Mocha')
    expect(resolveAppIconName('matchTheme', 'dracula')).toBe('Dracula')
  })

  test('a specific icon ignores the family', () => {
    expect(resolveAppIconName('latte', 'dracula')).toBe('Latte')
    expect(resolveAppIconName('light', 'catppuccin')).toBe('Light')
  })
})

describe('isAppIconPreference', () => {
  test('accepts matchTheme, original and every theme name', () => {
    expect(isAppIconPreference('matchTheme')).toBe(true)
    expect(isAppIconPreference('original')).toBe(true)
    expect(isAppIconPreference('dark')).toBe(true)
    expect(isAppIconPreference('latte')).toBe(true)
  })

  test('rejects anything else', () => {
    expect(isAppIconPreference('Dark')).toBe(false)
    expect(isAppIconPreference('')).toBe(false)
    expect(isAppIconPreference(null)).toBe(false)
    expect(isAppIconPreference(42)).toBe(false)
  })
})
