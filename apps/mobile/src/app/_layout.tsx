import {
  JetBrainsMono_400Regular,
  JetBrainsMono_400Regular_Italic,
  JetBrainsMono_500Medium,
  JetBrainsMono_500Medium_Italic,
  JetBrainsMono_700Bold,
  JetBrainsMono_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/jetbrains-mono'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  DarkTheme,
  DefaultTheme,
  type ErrorBoundaryProps,
  ThemeProvider as NavigationThemeProvider,
  Stack,
  useSegments,
} from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { useEffect, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { ConnectionProvider, useConnectionStore } from '@/core/connection'
import { restoreLanguagePreference, useLanguageStore } from '@/core/i18n'
import { restorePanes } from '@/core/layout/panes-store'
import { navigationTheme, restoreThemePreference, ThemeProvider, useTheme } from '@/core/theme'
import { useBackgroundUpdates } from '@/core/updates'
import { restoreCommandRecents } from '@/features/autocomplete/recents-store'
import { restoreAutocorrectSetting } from '@/features/conversation/autocorrect-store'
import { restoreFollow } from '@/features/conversation/follow-store'
import { restoreKeyBar } from '@/features/conversation/key-bar-store'
import { restoreKeyboardToolbar } from '@/features/conversation/keyboard-toolbar-store'
import { restoreReturnKeySettings } from '@/features/conversation/return-key-store'
import { restoreToolTabs } from '@/features/conversation/tool-tab-store'
import { bindDrafts } from '@/features/drafts/persistence'
import { installErrorCapture, setRoute } from '@/features/error-reports/capture'
import { CrashPromptSheet } from '@/features/error-reports/components/CrashPromptSheet'
import { ErrorFallback } from '@/features/error-reports/components/ErrorFallback'
import { restoreShakeSetting } from '@/features/error-reports/shake-store'
import { HandsFreeRunner } from '@/features/hands-free/HandsFreeRunner'
import { restoreOpenAfterCreateSettings } from '@/features/lifecycle/open-after-create-store'
import { restoreLiveStatusSetting } from '@/features/live-status/settings-store'
import { restorePerformanceSetting } from '@/features/performance/store'
import { usePerformanceMonitoring } from '@/features/performance/use-performance'
import { restorePushSettings } from '@/features/push/push-settings-store'
import { restoreSessionDensity } from '@/features/sessions/density-store'
import { restoreSessionPrefs } from '@/features/sessions/prefs-store'
import { restoreSessionSort } from '@/features/sessions/sort-store'
import { restoreAppIconPreference, useApplyAppIcon } from '@/features/settings/app-icon-store'
import { restoreDeveloperMode } from '@/features/settings/developer-store'
import { restoreMachineAlias, useMachineNameSync } from '@/features/settings/machine-store'
import { useRevokedNotice } from '@/features/settings/use-revoked-notice'
import { restoreTemplates } from '@/features/templates/store'
import { restoreVoiceInteraction } from '@/features/voice/voice-interaction-store'
import { restoreVoiceLanguage } from '@/features/voice/voice-language-store'
import { restoreVoicePolish } from '@/features/voice/voice-polish-store'
import { StatusHost, stackScreenOptions } from '@/ui'

void SplashScreen.preventAutoHideAsync()
// Before anything renders, so a crash at start-up is recorded too.
installErrorCapture()

/** Render errors anywhere in the app (Expo Router error boundary of the root route). */
export function ErrorBoundary(props: ErrorBoundaryProps) {
  return <ErrorFallback {...props} />
}

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 10_000 } },
})

export default function RootLayout() {
  // Medium italic and extra bold are the Bold Text faces of italic and bold (#646).
  const [fontsLoaded] = useFonts({
    JetBrainsMono_400Regular,
    JetBrainsMono_400Regular_Italic,
    JetBrainsMono_500Medium,
    JetBrainsMono_500Medium_Italic,
    JetBrainsMono_700Bold,
    JetBrainsMono_800ExtraBold,
  })
  const credentialsLoaded = useConnectionStore((s) => s.credentialsLoaded)
  // The saved language is read before the first frame, so an explicit choice never flashes as the
  // phone's language.
  const languageRestored = useLanguageStore((s) => s.restored)
  const ready = fontsLoaded && credentialsLoaded && languageRestored
  useBackgroundUpdates()
  usePerformanceMonitoring()

  useRevokedNotice()
  // The old single alias moves onto the active computer once the computers are read.
  useEffect(() => {
    if (credentialsLoaded) void restoreMachineAlias()
  }, [credentialsLoaded])

  useEffect(() => {
    void restoreLanguagePreference()
    void restorePerformanceSetting()
    void restoreShakeSetting()
    void restoreDeveloperMode()
    void restoreThemePreference()
    void restoreAppIconPreference()
    void restoreSessionSort()
    void restoreSessionDensity()
    void restorePanes()
    void restoreSessionPrefs()
    void restorePushSettings()
    void restoreOpenAfterCreateSettings()
    void restoreReturnKeySettings()
    void restoreAutocorrectSetting()
    void restoreKeyBar()
    void restoreKeyboardToolbar()
    void restoreFollow()
    void restoreToolTabs()
    void restoreLiveStatusSetting()
    void restoreCommandRecents()
    void restoreVoiceLanguage()
    void restoreVoicePolish()
    void restoreVoiceInteraction()
    void restoreTemplates()
  }, [])

  // Restores the unsent prompts saved on this device and keeps saving them.
  useEffect(() => bindDrafts(), [])

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync()
  }, [ready])

  return (
    <ThemeProvider>
      <Shell ready={ready} />
    </ThemeProvider>
  )
}

/** Providers and the root navigator, painted with the current theme. */
function Shell({ ready }: { ready: boolean }) {
  const { t } = useTranslation()
  const theme = useTheme()
  // The navigators' own background (behind the transparent iOS 26 header) follows the app theme.
  const navTheme = useMemo(() => navigationTheme(theme, { dark: DarkTheme, light: DefaultTheme }), [theme])
  const segments = useSegments()
  useMachineNameSync()
  useApplyAppIcon()
  useEffect(() => setRoute(segments), [segments])
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <ConnectionProvider>
            {ready ? (
              <NavigationThemeProvider value={navTheme}>
                <Stack screenOptions={stackScreenOptions(theme)}>
                  <Stack.Screen name="(main)" options={{ headerShown: false }} />
                  <Stack.Screen name="pair" options={{ title: t('nav.pair'), presentation: 'modal' }} />
                  {/* Right after pairing: the name the computer lists this device by (#592). */}
                  <Stack.Screen
                    name="name-device"
                    options={{ title: t('nav.nameDevice'), presentation: 'modal' }}
                  />
                  {/* After the name, when this phone was never asked for notifications (#656). */}
                  <Stack.Screen
                    name="notifications-intro"
                    options={{ title: t('nav.notifications'), presentation: 'modal' }}
                  />
                  <Stack.Screen
                    name="setup-guide"
                    options={{ title: t('nav.setupGuide'), presentation: 'modal' }}
                  />
                </Stack>
              </NavigationThemeProvider>
            ) : null}
            <CrashPromptSheet />
            {/* How a quick action went (#655), over every screen. */}
            <StatusHost />
            {/* Hands-free keeps running when the user leaves the session screen or locks the phone. */}
            <HandsFreeRunner />
          </ConnectionProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  )
}
