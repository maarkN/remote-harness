import { useEffect } from 'react'
import { AccessibilityInfo, AppState, Platform } from 'react-native'
import { setBoldText, setHighContrast } from './store'

/** The system's higher-contrast setting: Increase Contrast on iOS, High contrast text on Android. */
function readHighContrast(): Promise<boolean> {
  return Platform.OS === 'ios'
    ? AccessibilityInfo.isDarkerSystemColorsEnabled()
    : AccessibilityInfo.isHighTextContrastEnabled()
}

/**
 * Mirrors Bold Text and Increase Contrast into the theme store (#646): read at start, on their change
 * events and again whenever the app comes back to the foreground (a setting changed meanwhile).
 */
export function useAccessibilitySettings(): void {
  useEffect(() => {
    const read = () => {
      void readHighContrast()
        .then(setHighContrast)
        .catch(() => undefined)
      if (Platform.OS === 'ios') {
        void AccessibilityInfo.isBoldTextEnabled()
          .then(setBoldText)
          .catch(() => undefined)
      }
    }
    read()
    const subscriptions = [
      AccessibilityInfo.addEventListener(
        Platform.OS === 'ios' ? 'darkerSystemColorsChanged' : 'highTextContrastChanged',
        setHighContrast,
      ),
      AccessibilityInfo.addEventListener('boldTextChanged', setBoldText),
      AppState.addEventListener('change', (state) => {
        if (state === 'active') read()
      }),
    ]
    return () => {
      for (const subscription of subscriptions) subscription.remove()
    }
  }, [])
}
