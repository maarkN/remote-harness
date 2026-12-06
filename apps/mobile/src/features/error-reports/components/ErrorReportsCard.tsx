import { router } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { StyleSheet, View } from 'react-native'
import { space } from '@/core/theme'
import { PerformanceSwitch } from '@/features/performance/PerformanceSwitch'
import { Button, Card, Heading, Text } from '@/ui'
import { firebaseInBuild } from '../crashlytics'
import { useErrorReportsStore } from '../store'
import { PreferenceChoice } from './PreferenceChoice'
import { ShakeSwitch } from './ShakeSwitch'

/** Settings → Error reports: the consent choice, "Shake to report" and "Report a problem". */
export function ErrorReportsCard() {
  const { t } = useTranslation()
  const count = useErrorReportsStore((s) => s.entries.length)
  const firebase = firebaseInBuild()
  return (
    <Card>
      <View style={styles.gap}>
        <Heading>{t('errorReports.title')}</Heading>
        <Text size="xs" color="textMuted">
          {t('errorReports.hint')}
        </Text>
        {firebase ? (
          <>
            <PreferenceChoice />
            <PerformanceSwitch />
          </>
        ) : (
          <Text size="xs" color="textMuted">
            {t('errorReports.unavailable')}
          </Text>
        )}
        <Text size="xs" color="textMuted">
          {t('errorReports.recorded', { count })}
        </Text>
        <ShakeSwitch />
        <Button label={t('settings.reportProblem')} onPress={() => router.push('/report')} />
      </View>
    </Card>
  )
}

const styles = StyleSheet.create({ gap: { gap: space.sm } })
