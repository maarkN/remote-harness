import * as SecureStore from 'expo-secure-store'
import { Appearance, PixelRatio } from 'react-native'
import { create } from 'zustand'
import { type ColorScheme, THEMES, type Theme } from './palettes'
import { isThemePreference, resolveThemeName, type ThemePreference } from './resolve'
import { isLargeText } from './text-scale'
import { themeVariant } from './variants'

const THEME_KEY = 'remote-harness.theme'

export type ThemeState = {
  /** Saved on the device; `system` by default. */
  preference: ThemePreference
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
  preference: 'system',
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

/** Current theme for code outside React (e.g. props built in effects). */
export function currentTheme(): Theme {
  return selectTheme(useThemeStore.getState())
}

/** Loads the persisted choice; called once at app start. */
export async function restoreThemePreference(): Promise<void> {
  const saved = await SecureStore.getItemAsync(THEME_KEY).catch(() => null)
  useThemeStore.setState(
    isThemePreference(saved) ? { preference: saved, restored: true } : { restored: true },
  )
}

export async function setThemePreference(preference: ThemePreference): Promise<void> {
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
