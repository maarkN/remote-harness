import { StatusBar } from 'expo-status-bar'
import * as SystemUI from 'expo-system-ui'
import { type ReactNode, useEffect } from 'react'
import { Appearance, useColorScheme, useWindowDimensions } from 'react-native'
import { setFontScale, setSystemScheme, useThemeStore } from './store'
import { useAccessibilitySettings } from './use-accessibility-settings'
import { useTheme } from './use-theme'

/**
 * Mirrors the phone's light/dark mode into the theme store, paints the root view with the theme
 * background (what shows behind transitions and the keyboard), styles the status bar for it and,
 * with an explicit theme, makes the native surfaces (alerts, action sheets, keyboard) follow its
 * scheme; with "System" the phone keeps deciding. Also mirrors the system text size into large text
 * mode (#645), and Bold Text and Increase Contrast into the theme's variant (#646), once for the
 * whole app.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme()
  const { fontScale } = useWindowDimensions()
  const preference = useThemeStore((s) => s.preference)
  const theme = useTheme()
  useAccessibilitySettings()

  useEffect(() => {
    setSystemScheme(system === 'light' ? 'light' : 'dark')
  }, [system])

  useEffect(() => {
    setFontScale(fontScale)
  }, [fontScale])

  useEffect(() => {
    // `unspecified` hands the scheme back to the phone.
    Appearance.setColorScheme(preference === 'system' ? 'unspecified' : theme.scheme)
  }, [preference, theme.scheme])

  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(theme.colors.background).catch(() => undefined)
  }, [theme])

  return (
    <>
      <StatusBar style={theme.scheme === 'dark' ? 'light' : 'dark'} />
      {children}
    </>
  )
}
