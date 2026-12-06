import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { StyleSheet, View } from 'react-native'
import { space } from '@/core/theme'
import { Button, Sheet, Text } from '@/ui'
import { crashReport, dismissCrashReport, sendCrashReport } from '../capture'
import { reportJson } from '../format'
import { useErrorReportsStore } from '../store'
import { PreferenceChoice } from './PreferenceChoice'
import { ReportPreview } from './ReportPreview'

/** Asked on the launch after a crash ("Ask each time"): preview, Send / Don't send, next time. */
export function CrashPromptSheet() {
  const { t } = useTranslation()
  const prompt = useErrorReportsStore((s) => s.prompt)
  const [busy, setBusy] = useState(false)
  // Rebuilt each time the prompt opens.
  const preview = useMemo(() => (prompt ? reportJson(crashReport()) : ''), [prompt])

  const run = async (action: () => Promise<unknown>) => {
    setBusy(true)
    await action().catch(() => undefined)
    setBusy(false)
  }

  return (
    <Sheet
      visible={prompt !== null}
      // Closing it (swipe, Esc, back, the close button) is "Don't send".
      onClose={() => void run(dismissCrashReport)}
      dismissible={!busy}
      title={t('errorReports.crash.title')}
      header={
        <Text size="sm" color="textMuted">
          {t('errorReports.crash.body')}
        </Text>
      }
      contentStyle={styles.body}
      footer={
        <View style={styles.actions}>
          <Button
            label={t('errorReports.crash.dontSend')}
            variant="ghost"
            disabled={busy}
            flex
            onPress={() => void run(dismissCrashReport)}
          />
          <Button
            label={t('errorReports.crash.send')}
            variant="primary"
            loading={busy}
            flex
            onPress={() => void run(sendCrashReport)}
          />
        </View>
      }
    >
      <ReportPreview text={preview} />
      {prompt?.native ? (
        <Text size="xs" color="textMuted">
          {t('errorReports.crash.native')}
        </Text>
      ) : null}
      <Text size="xs" color="textMuted">
        {t('errorReports.crash.nextTime')}
      </Text>
      <PreferenceChoice />
    </Sheet>
  )
}

const styles = StyleSheet.create({
  body: { gap: space.sm },
  actions: { flexDirection: 'row', gap: space.sm },
})
