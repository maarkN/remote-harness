import type { Palette } from './palettes'

/** The color keys React Navigation paints with (its `Theme['colors']`). */
type NavigationColorKey = 'primary' | 'background' | 'card' | 'text' | 'border' | 'notification'

/**
 * React Navigation's theme from the app's: its `DarkTheme` or `DefaultTheme` (passed in, so this
 * stays free of React Native) with the current palette. Without it the navigators keep
 * `DefaultTheme`, whose light gray background shows through the transparent iOS 26 header above
 * every pushed screen, also in the dark themes.
 */
export function navigationTheme<T extends { dark: boolean; colors: Record<NavigationColorKey, unknown> }>(
  theme: Pick<Palette, 'scheme' | 'colors'>,
  base: { dark: T; light: T },
): T {
  const from = theme.scheme === 'dark' ? base.dark : base.light
  const themed = {
    ...from,
    dark: theme.scheme === 'dark',
    colors: {
      ...from.colors,
      primary: theme.colors.accent,
      background: theme.colors.background,
      card: theme.colors.background,
      text: theme.colors.text,
      border: theme.colors.border,
      notification: theme.colors.accent,
    },
  }
  return themed as T
}
