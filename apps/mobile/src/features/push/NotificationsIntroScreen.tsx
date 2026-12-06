import { router, Stack } from 'expo-router'
import { Bell } from 'lucide-react-native'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ScrollView, StyleSheet, View } from 'react-native'
import { space, useTheme } from '@/core/theme'
import { BarButton, Button, Card, headerLeftAction, Screen, Text } from '@/ui'
import { askForNotifications } from './permission'

/**
 * After Name this device, when this phone was never asked for notifications (#656): what they
 * bring, then Continue shows the system prompt. Not Now (and a swipe) leave without asking; Settings
 * → Notifications asks later. Either way the session list opens next.
 */
export function NotificationsIntroScreen() {
  const { t } = useTranslation()
  const { colors } = useTheme()
  const [asking, setAsking] = useState(false)
  const done = () => router.replace('/')

  const onContinue = () => {
    setAsking(true)
    void askForNotifications().finally(done)
  }

  return (
    <Screen>
      <Stack.Screen
        options={{
          ...headerLeftAction(<BarButton label={t('common.notNow')} disabled={asking} onPress={done} />),
        }}
      />
      <ScrollView contentContainerStyle={styles.content}>
        <Card>
          <View style={styles.gap}>
            <Bell size={28} color={colors.accentText} />
            <Text size="lg" weight="bold" accessibilityRole="header">
              {t('notificationsIntro.title')}
            </Text>
            <Text color="textMuted">{t('notificationsIntro.body')}</Text>
          </View>
        </Card>
        <Button label={t('common.continue')} variant="primary" loading={asking} onPress={onContinue} />
        <Text size="sm" color="textMuted">
          {t('notificationsIntro.later')}
        </Text>
      </ScrollView>
    </Screen>
  )
}

const styles = StyleSheet.create({
  content: { padding: space.lg, gap: space.lg },
  gap: { gap: space.md },
})
