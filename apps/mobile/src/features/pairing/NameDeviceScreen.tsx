import { deviceIdOf } from '@remote-harness/protocol'
import * as Device from 'expo-device'
import { router, Stack, useNavigation } from 'expo-router'
import { usePreventRemove } from 'expo-router/react-navigation'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { KeyboardAvoidingView, Platform, ScrollView, TextInput, View } from 'react-native'
import { useConnectionStore, useDaemonClient } from '@/core/connection'
import { errorMessage } from '@/core/connection/error-message'
import { noiseCrypto } from '@/core/crypto'
import { keyboardBehavior } from '@/core/platform/platform'
import { fontSize, makeStyles, radius, space, useTheme } from '@/core/theme'
import { useAfterNameRoute } from '@/features/push/use-notification-step'
import { BarButton, Card, confirmDiscard, headerActions, headerLeftAction, Screen, Text } from '@/ui'
import { cleanDeviceName, suggestedDeviceName } from './device-name'

/** The name the step starts with, from what the system says about this device. */
function initialName(): string {
  return suggestedDeviceName({
    os: Platform.OS,
    isPad: Platform.OS === 'ios' && Platform.isPad,
    deviceName: Device.deviceName,
    modelName: Device.modelName,
  })
}

/**
 * Right after pairing (#592): the name the computer lists this device by. Save sends
 * `devices.rename` once the connection is open; Skip keeps the platform default the pairing sent.
 * Both go on to the Notifications step when it is due (#656).
 */
export function NameDeviceScreen() {
  const { t } = useTranslation()
  const theme = useTheme()
  const { colors } = theme
  const styles = useStyles()
  const client = useDaemonClient()
  const status = useConnectionStore((s) => s.status)
  const credentials = useConnectionStore((s) => s.credentials)
  const navigation = useNavigation()
  const [name, setName] = useState(initialName)
  // What the field opened with: a changed name is asked about before the modal goes (#650).
  const [original] = useState(name)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const open = status === 'open' && client !== null && credentials !== null
  // The Notifications step when this phone was never asked (#656), else the session list.
  const next = useAfterNameRoute()
  const done = () => router.replace(next)

  const save = () => {
    const clean = cleanDeviceName(name)
    if (!clean) {
      setError(t('devices.nameInvalid'))
      return
    }
    if (!open || !client || !credentials) return
    setBusy(true)
    setError(null)
    const deviceId = deviceIdOf(noiseCrypto, credentials.deviceKey.publicKey)
    client.request({ type: 'devices.rename', deviceId, name: clean }).then(done, (e: unknown) => {
      setBusy(false)
      setError(t('pairing.name.failed', { error: errorMessage(e, t) }))
    })
  }

  usePreventRemove(name !== original && !busy, ({ data }) =>
    confirmDiscard(t, theme, () => navigation.dispatch(data.action)),
  )

  return (
    <Screen>
      {/* Skip at the leading edge, Save at the trailing edge of the modal's bar (#650). */}
      <Stack.Screen
        options={{
          ...headerLeftAction(<BarButton label={t('pairing.name.skip')} disabled={busy} onPress={done} />),
          ...headerActions(
            <BarButton
              label={t('pairing.name.save')}
              prominent
              loading={busy || !open}
              disabled={busy || !open}
              onPress={save}
            />,
          ),
        }}
      />
      <KeyboardAvoidingView behavior={keyboardBehavior(Platform.OS)} style={styles.flex}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text size="xl" weight="bold" accessibilityRole="header">
            <Text size="xl" weight="bold" color="accentText">
              {'> '}
            </Text>
            {t('pairing.name.title')}
          </Text>
          <Text color="textMuted">{t('pairing.name.body')}</Text>
          <View style={styles.field}>
            <Text size="xs" color="textMuted">
              {t('pairing.name.label')}
            </Text>
            <TextInput
              value={name}
              onChangeText={(text) => {
                setName(text)
                setError(null)
              }}
              accessibilityLabel={t('pairing.name.label')}
              maxLength={64}
              autoFocus
              autoCorrect={false}
              returnKeyType="done"
              onSubmitEditing={save}
              selectTextOnFocus
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />
          </View>
          {open ? null : <Text color="textMuted">{t('pairing.name.connecting')}</Text>}
          {error ? (
            <Card accent={colors.danger}>
              <Text color="danger">{error}</Text>
            </Card>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  )
}

const useStyles = makeStyles((theme) => ({
  flex: { flex: 1 },
  content: { padding: space.lg, gap: space.lg },
  field: { gap: space.xs },
  input: {
    backgroundColor: theme.colors.background,
    borderColor: theme.colors.border,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    color: theme.colors.text,
    fontFamily: theme.fonts.regular,
    fontSize: fontSize.md,
  },
}))
