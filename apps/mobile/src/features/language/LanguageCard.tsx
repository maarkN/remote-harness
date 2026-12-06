import { getLocales } from 'expo-localization'
import { useTranslation } from 'react-i18next'
import { Linking, StyleSheet, View } from 'react-native'
import { setLanguagePreference, useLanguageStore } from '@/core/i18n'
import { deviceLocale } from '@/core/i18n/device'
import { space } from '@/core/theme'
import { Button, Card, Heading, Text } from '@/ui'
import { LanguageOptionRows } from './LanguageOptionRows'
import { languageOptions } from './options'

/**
 * Settings → App → Language: the options, applied at once and saved, and a way to the phone's
 * settings for the app, where iOS and Android 13+ set a language for it alone that "Same as the
 * phone" follows (#656).
 */
export function LanguageCard() {
  const { t } = useTranslation()
  const preference = useLanguageStore((s) => s.preference)
  const rows = languageOptions(preference, deviceLocale(getLocales()), t)
  return (
    <Card>
      <View style={styles.gap}>
        <Heading>{t('language.title')}</Heading>
        <LanguageOptionRows rows={rows} onPick={(choice) => void setLanguagePreference(choice)} />
        <Text size="xs" color="textMuted">
          {t('language.hint')}
        </Text>
        <Text size="xs" color="textMuted">
          {t('language.phoneHint')}
        </Text>
        <View style={styles.actions}>
          <Button
            label={t('common.openSettings')}
            variant="ghost"
            compact
            onPress={() => void Linking.openSettings()}
          />
        </View>
      </View>
    </Card>
  )
}

const styles = StyleSheet.create({
  gap: { gap: space.sm },
  actions: { flexDirection: 'row' },
})
