import type { ColorScheme, ThemeName } from './palettes'

/**
 * What the user picks in Settings → Appearance (#667, ADR-0010): a family, whose dark or light half
 * the phone's appearance picks. The app never forces dark or light.
 */
export const THEME_FAMILIES = ['remoteHarness', 'catppuccin', 'dracula'] as const
export type ThemeFamily = (typeof THEME_FAMILIES)[number]

/** Each family's half for each system appearance (Dracula has no light palette: it uses Light). */
export const FAMILY_THEMES: Record<ThemeFamily, Record<ColorScheme, ThemeName>> = {
  remoteHarness: { dark: 'dark', light: 'light' },
  catppuccin: { dark: 'mocha', light: 'latte' },
  dracula: { dark: 'dracula', light: 'light' },
}

export const DEFAULT_THEME_FAMILY: ThemeFamily = 'remoteHarness'

export function isThemeFamily(value: unknown): value is ThemeFamily {
  return typeof value === 'string' && (THEME_FAMILIES as readonly string[]).includes(value)
}

/** What earlier versions saved (System or one theme that locked the appearance) and its family. */
const SAVED_BEFORE_FAMILIES = new Map<string, ThemeFamily>([
  ['system', 'remoteHarness'],
  ['dark', 'remoteHarness'],
  ['light', 'remoteHarness'],
  ['mocha', 'catppuccin'],
  ['latte', 'catppuccin'],
  ['dracula', 'dracula'],
])

/** The family a saved value stands for, from this version or an earlier one; `null` for anything else. */
export function migrateThemePreference(saved: unknown): ThemeFamily | null {
  if (isThemeFamily(saved)) return saved
  return typeof saved === 'string' ? (SAVED_BEFORE_FAMILIES.get(saved) ?? null) : null
}

export function resolveThemeName(family: ThemeFamily, system: ColorScheme): ThemeName {
  return FAMILY_THEMES[family][system]
}
