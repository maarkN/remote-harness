import * as SecureStore from 'expo-secure-store'
import { Appearance, PixelRatio } from 'react-native'
import { create } from 'zustand'
import { type ColorScheme, THEMES, type Theme } from './palettes'
import { DEFAULT_THEME_FAMILY, migrateThemePreference, resolveThemeName, type ThemeFamily } from './resolve'
import { isLargeText } from './text-scale'
import { themeVariant } from './variants'

const THEME_KEY = 'remote-harness.theme'

export type ThemeState = {
  /** The theme family saved on the device (#667); Remote Harness by default. */
  preference: ThemeFamily
  /** The phone's light/dark mode, mirrored by `ThemeProvider`. */
  system: ColorScheme
  /** Whether the saved preference has been read (saved or not); `preference` is a default until then. */
  restored: boolean
  /** The system text size is in large text mode (#645), mirrored by `ThemeProvider`. */
  largeText: boolean
  /** Increase Contrast (iOS) / High contrast text (Android), mirrored by `ThemeProvider` (#646). */
  highContrast: boolean
  /** Bold Text (iOS), mirrored by `ThemeProvider` (#646). */
  boldText: boolean
}

export const useThemeStore = create<ThemeState>(() => ({
  preference: DEFAULT_THEME_FAMILY,
  // The phone's scheme from the first render, so nothing resolves to a placeholder theme first.
  system: Appearance.getColorScheme() === 'light' ? 'light' : 'dark',
  restored: false,
  largeText: isLargeText(PixelRatio.getFontScale()),
  highContrast: false,
  boldText: false,
}))

/**
 * The theme the preference and the system scheme resolve to, in the variant the system's contrast
 * and text weight ask for (one stable object per combination).
 */
export function selectTheme(state: ThemeState): Theme {
  return themeVariant(
    THEMES[resolveThemeName(state.preference, state.system)],
    state.highContrast,
    state.boldText,
  )
}

/** The family and contrast the app draws with, for code outside React (the live status palettes). */
export function currentThemeChoice(): { family: ThemeFamily; highContrast: boolean } {
  const { preference, highContrast } = useThemeStore.getState()
  return { family: preference, highContrast }
}

/** Current theme for code outside React (e.g. props built in effects). */
export function currentTheme(): Theme {
  return selectTheme(useThemeStore.getState())
}

/**
 * Loads the persisted choice; called once at app start. A theme saved by an earlier version (which
 * locked the appearance) is read as its family; the next change saves the family itself.
 */
export async function restoreThemePreference(): Promise<void> {
  const saved = migrateThemePreference(await SecureStore.getItemAsync(THEME_KEY).catch(() => null))
  useThemeStore.setState(saved ? { preference: saved, restored: true } : { restored: true })
}

export async function setThemePreference(preference: ThemeFamily): Promise<void> {
  useThemeStore.setState({ preference })
  await SecureStore.setItemAsync(THEME_KEY, preference).catch(() => undefined)
}

export function setSystemScheme(system: ColorScheme): void {
  if (useThemeStore.getState().system !== system) useThemeStore.setState({ system })
}

/** Mirrors the system text scale (`fontScale`) into large text mode. */
export function setFontScale(fontScale: number): void {
  const largeText = isLargeText(fontScale)
  if (useThemeStore.getState().largeText !== largeText) useThemeStore.setState({ largeText })
}

/** Mirrors the system's Increase Contrast setting. */
export function setHighContrast(highContrast: boolean): void {
  if (useThemeStore.getState().highContrast !== highContrast) useThemeStore.setState({ highContrast })
}

/** Mirrors the system's Bold Text setting. */
export function setBoldText(boldText: boolean): void {
  if (useThemeStore.getState().boldText !== boldText) useThemeStore.setState({ boldText })
}
