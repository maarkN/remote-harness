import { describe, expect, test } from 'vitest'
import { THEME_NAMES } from './palettes'
import {
  FAMILY_THEMES,
  isThemeFamily,
  migrateThemePreference,
  resolveThemeName,
  THEME_FAMILIES,
} from './resolve'

describe('resolveThemeName (#667)', () => {
  test('the phone picks the half of the family', () => {
    expect(resolveThemeName('remoteHarness', 'dark')).toBe('dark')
    expect(resolveThemeName('remoteHarness', 'light')).toBe('light')
    expect(resolveThemeName('catppuccin', 'dark')).toBe('mocha')
    expect(resolveThemeName('catppuccin', 'light')).toBe('latte')
    expect(resolveThemeName('dracula', 'dark')).toBe('dracula')
    expect(resolveThemeName('dracula', 'light')).toBe('light')
  })

  test('every palette belongs to a family, each half in its own appearance', () => {
    const halves = THEME_FAMILIES.flatMap((family) => [
      FAMILY_THEMES[family].dark,
      FAMILY_THEMES[family].light,
    ])
    for (const name of THEME_NAMES) expect(halves).toContain(name)
  })
})

describe('migrateThemePreference', () => {
  test('a family stays as it is', () => {
    for (const family of THEME_FAMILIES) expect(migrateThemePreference(family)).toBe(family)
  })

  test('what earlier versions saved becomes its family', () => {
    expect(migrateThemePreference('system')).toBe('remoteHarness')
    expect(migrateThemePreference('dark')).toBe('remoteHarness')
    expect(migrateThemePreference('light')).toBe('remoteHarness')
    expect(migrateThemePreference('mocha')).toBe('catppuccin')
    expect(migrateThemePreference('latte')).toBe('catppuccin')
    expect(migrateThemePreference('dracula')).toBe('dracula')
  })

  test('anything else is no choice (the default applies)', () => {
    expect(migrateThemePreference(null)).toBeNull()
    expect(migrateThemePreference('')).toBeNull()
    expect(migrateThemePreference('solarized')).toBeNull()
    expect(migrateThemePreference('toString')).toBeNull()
    expect(migrateThemePreference(1)).toBeNull()
  })

  test('isThemeFamily only accepts the three families', () => {
    expect(isThemeFamily('catppuccin')).toBe(true)
    expect(isThemeFamily('mocha')).toBe(false)
  })
})
