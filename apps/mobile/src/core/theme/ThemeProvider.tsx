import { StatusBar } from 'expo-status-bar'
import * as SystemUI from 'expo-system-ui'
import { type ReactNode, useEffect } from 'react'
import { useColorScheme, useWindowDimensions } from 'react-native'
import { setFontScale, setSystemScheme } from './store'
import { useAccessibilitySettings } from './use-accessibility-settings'
import { useTheme } from './use-theme'

/**
 * Mirrors the phone's light/dark mode into the theme store, which picks the family's half (#667),
 * paints the root view with the theme background (what shows behind transitions and the keyboard)
 * and styles the status bar for it. The native surfaces (alerts, action sheets, keyboard) are left to
 * the phone, which always decides the appearance. Also mirrors the system text size into large text
 * mode (#645), and Bold Text and Increase Contrast into the theme's variant (#646), once for the
 * whole app.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme()
  const { fontScale } = useWindowDimensions()
  const theme = useTheme()
  useAccessibilitySettings()

  useEffect(() => {
    setSystemScheme(system === 'light' ? 'light' : 'dark')
  }, [system])

  useEffect(() => {
    setFontScale(fontScale)
  }, [fontScale])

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
