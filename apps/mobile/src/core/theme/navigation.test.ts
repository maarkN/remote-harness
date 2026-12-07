import { describe, expect, test } from 'vitest'
import { navigationTheme } from './navigation'
import { THEMES } from './palettes'

const colors = {
  primary: 'p',
  background: 'b',
  card: 'c',
  text: 't',
  border: 'r',
  notification: 'n',
}
const base = {
  dark: { dark: true, colors, fonts: 'dark-fonts' },
  light: { dark: false, colors, fonts: 'light-fonts' },
}

describe('navigationTheme', () => {
  test.each(Object.values(THEMES))('$name paints the navigators with its own background', (theme) => {
    const nav = navigationTheme(theme, base)
    expect(nav.dark).toBe(theme.scheme === 'dark')
    expect(nav.fonts).toBe(theme.scheme === 'dark' ? 'dark-fonts' : 'light-fonts')
    expect(nav.colors).toEqual({
      primary: theme.colors.accent,
      background: theme.colors.background,
      card: theme.colors.background,
      text: theme.colors.text,
      border: theme.colors.border,
      notification: theme.colors.accent,
    })
  })
})
