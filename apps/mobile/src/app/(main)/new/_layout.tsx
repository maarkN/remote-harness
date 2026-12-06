import { Stack } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { useTheme } from '@/core/theme'
import { stackScreenOptions } from '@/ui'

/**
 * New session is a modal with its own stack (#649): its pickers are pushed inside it with a back
 * button instead of opening sheets over the modal.
 */
export default function NewSessionLayout() {
  const { t } = useTranslation()
  const theme = useTheme()
  return (
    <Stack screenOptions={stackScreenOptions(theme)}>
      <Stack.Screen name="index" options={{ title: t('nav.newSession') }} />
      <Stack.Screen name="recent" options={{ title: t('newSession.recentSheet.title') }} />
      <Stack.Screen name="browse" options={{ title: t('newSession.picker.title') }} />
      <Stack.Screen name="templates" options={{ title: t('templates.title') }} />
      <Stack.Screen name="model" options={{ title: t('modelPicker.title') }} />
    </Stack>
  )
}
