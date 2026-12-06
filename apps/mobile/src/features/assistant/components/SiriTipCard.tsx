import { resolveLocale } from '@remote-harness/protocol'
import { useTranslation } from 'react-i18next'
import { Linking, Platform, StyleSheet, View } from 'react-native'
import { space } from '@/core/theme'
import { Button, Card, Heading, Text } from '@/ui'
import { siriTipPhrases } from '../siri-tip'

/**
 * Settings → Voice (iOS): makes the App Shortcuts discoverable (#666): what to say to Siri, and a
 * button to the Shortcuts app, where the app's shortcuts show with their symbols.
 */
export function SiriTipCard() {
  const { t, i18n } = useTranslation()
  if (Platform.OS !== 'ios') return null
  const phrases = siriTipPhrases(resolveLocale(i18n.language))
  return (
    <Card>
      <View style={styles.gap}>
        <Heading>{t('voice.siriTitle')}</Heading>
        <Text size="sm" color="textMuted">
          {t('voice.siriHint')}
        </Text>
        {phrases.map((phrase) => (
          <Text key={phrase}>{`“${phrase}”`}</Text>
        ))}
        <Button
          label={t('voice.siriOpenShortcuts')}
          variant="secondary"
          compact
          onPress={() => void Linking.openURL('shortcuts://').catch(() => undefined)}
        />
      </View>
    </Card>
  )
}

const styles = StyleSheet.create({
  gap: { gap: space.sm },
})
