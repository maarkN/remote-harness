import { type BarcodeScanningResult, CameraView, useCameraPermissions } from 'expo-camera'
import * as Clipboard from 'expo-clipboard'
import { router, Stack, useLocalSearchParams } from 'expo-router'
import { ChevronRight, CirclePlay, ClipboardPaste, Keyboard, QrCode, Rocket, X } from 'lucide-react-native'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import {
  AppState,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native'
import { useConnectionStore } from '@/core/connection'
import { keyboardBehavior } from '@/core/platform/platform'
import { fontSize, makeStyles, radius, space, useTheme } from '@/core/theme'
import { isScreenshotBuild, startDemo } from '@/features/demo/demo-mode'
import { BarButton, Button, Card, Heading, headerLeftAction, IconButton, Screen, Text } from '@/ui'
import { ConfirmCodeStep } from './ConfirmCodeStep'
import { type ParsedPairingCode, pairingCodeFromRoute, parsePairingLink } from './parse-pairing-url'
import { usePairing } from './use-pairing'

type Mode = 'scan' | 'manual'

export function PairScreen() {
  const { t } = useTranslation()
  const { colors } = useTheme()
  const styles = useStyles()
  const params = useLocalSearchParams<Record<string, string | string[]>>()
  const [permission, requestPermission, readPermission] = useCameraPermissions()
  const [mode, setMode] = useState<Mode>('scan')
  const { pair, confirm, cancel, pending, busy, error, setError } = usePairing()
  const pairAgain = useConnectionStore((s) => s.pairAgain)
  // Another device removed this one from its last computer (#655): said here, not in an alert.
  const revokedFrom = useConnectionStore((s) => s.revokedFrom)
  // Only before the first pairing, so the demo never mixes with real computers.
  const canDemo = useConnectionStore((s) => s.computers.length === 0)
  const locked = useRef(false)

  // Back from the settings with the camera turned on (#656): scan without reopening the screen.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void readPermission()
    })
    return () => subscription.remove()
  }, [readPermission])

  // Screenshot builds skip this screen: straight into the offline demo, as if a computer were paired,
  // once start-up has settled (the demo's handshake must not compete with it for the JavaScript thread).
  useEffect(() => {
    if (!canDemo || !isScreenshotBuild()) return
    const timer = setTimeout(() => {
      startDemo({ unavailable: t('demo.unavailable'), reply: t('demo.reply') })
      router.replace('/')
    }, 2000)
    return () => clearTimeout(timer)
  }, [canDemo, t])

  /** Pairs with a parsed code, or explains why it cannot be used. */
  const start = useCallback(
    (parsed: ParsedPairingCode, invalid: string) => {
      if (!parsed.ok) {
        setError(parsed.reason === 'legacy' ? t('pairing.legacyCode') : invalid)
        return
      }
      locked.current = true
      void pair(parsed.code).finally(() => {
        locked.current = false
      })
    },
    [pair, setError, t],
  )

  // Opened through a `remoteharness://pair?...` or `claude-remote://pair?...` link (e.g. scanned with
  // the iOS Camera app).
  useEffect(() => {
    const fromLink = pairingCodeFromRoute(params)
    if (fromLink && !locked.current && !pending) start(fromLink, t('pairing.invalidQr'))
  }, [params, start, t, pending])

  const onScanned = ({ data }: BarcodeScanningResult) => {
    if (locked.current || busy) return
    start(parsePairingLink(data), t('pairing.invalidQr'))
  }

  // Cancel at the leading edge once a computer is paired (#650); the first pairing has nowhere to go
  // back to. Scanning pairs by itself, so there is no confirm action in the bar.
  const cancelButton = canDemo ? null : (
    <Stack.Screen
      options={headerLeftAction(<BarButton label={t('common.cancel')} onPress={() => router.back()} />)}
    />
  )

  // The computer now shows the confirmation code (ADR-0009): a step of its own, nothing else.
  if (pending)
    return (
      <Screen>
        {cancelButton}
        <KeyboardAvoidingView behavior={keyboardBehavior(Platform.OS)} style={styles.flex}>
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            <ConfirmCodeStep
              machine={pending.code.name}
              busy={busy}
              error={error}
              onSubmit={(digits) => void confirm(digits)}
              onCancel={cancel}
            />
          </ScrollView>
        </KeyboardAvoidingView>
      </Screen>
    )

  return (
    <Screen>
      {cancelButton}
      <KeyboardAvoidingView behavior={keyboardBehavior(Platform.OS)} style={styles.flex}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text size="xl" weight="bold">
            <Text size="xl" weight="bold" color="accentText">
              {'> '}
            </Text>
            {t('pairing.title')}
          </Text>
          <Text color="textMuted">
            <Trans i18nKey="pairing.intro" components={{ cmd: <Text color="accentText" /> }} />
          </Text>
          {revokedFrom ? (
            <Card accent={colors.warning}>
              <View style={styles.revoked}>
                <View style={styles.flex}>
                  <Heading>{t('computers.revokedTitle')}</Heading>
                  <Text size="sm" color="textMuted">
                    {t('computers.revokedBody', { name: revokedFrom })}
                  </Text>
                </View>
                <IconButton
                  icon={X}
                  label={t('common.dismiss')}
                  onPress={() => useConnectionStore.getState().dismissRevoked()}
                />
              </View>
            </Card>
          ) : null}
          {pairAgain ? (
            <Card accent={colors.warning}>
              <Text color="warning">
                <Trans i18nKey="pairing.pairAgain" components={{ cmd: <Text color="accentText" /> }} />
              </Text>
            </Card>
          ) : null}

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('pairing.guideTitle')}
            onPress={() => router.push('/setup-guide')}
          >
            <Card accent={colors.accent}>
              <View style={styles.guide}>
                <Rocket size={20} color={colors.accentText} />
                <View style={styles.flex}>
                  <Text weight="bold">{t('pairing.guideTitle')}</Text>
                  <Text size="sm" color="textMuted">
                    {t('pairing.guideHint')}
                  </Text>
                </View>
                <ChevronRight size={18} color={colors.textMuted} />
              </View>
            </Card>
          </Pressable>

          {canDemo ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('demo.tryTitle')}
              onPress={() => {
                startDemo({ unavailable: t('demo.unavailable'), reply: t('demo.reply') })
                router.replace('/')
              }}
            >
              <Card>
                <View style={styles.guide}>
                  <CirclePlay size={20} color={colors.accentText} />
                  <View style={styles.flex}>
                    <Text weight="bold">{t('demo.tryTitle')}</Text>
                    <Text size="sm" color="textMuted">
                      {t('demo.tryHint')}
                    </Text>
                  </View>
                  <ChevronRight size={18} color={colors.textMuted} />
                </View>
              </Card>
            </Pressable>
          ) : null}

          <View style={styles.tabs}>
            <Button
              label={t('pairing.tabQr')}
              compact
              flex
              variant={mode === 'scan' ? 'primary' : 'secondary'}
              icon={<QrCode size={16} color={mode === 'scan' ? colors.accentInk : colors.text} />}
              onPress={() => setMode('scan')}
            />
            <Button
              label={t('pairing.tabManual')}
              compact
              flex
              variant={mode === 'manual' ? 'primary' : 'secondary'}
              icon={<Keyboard size={16} color={mode === 'manual' ? colors.accentInk : colors.text} />}
              onPress={() => setMode('manual')}
            />
          </View>

          {mode === 'scan' ? (
            <Scanner
              granted={permission?.granted ?? false}
              canAsk={permission?.canAskAgain ?? true}
              onRequest={() => void requestPermission()}
              onManual={() => setMode('manual')}
              onScanned={onScanned}
              busy={busy}
            />
          ) : (
            <PasteForm
              busy={busy}
              onSubmit={(link) => start(parsePairingLink(link), t('pairing.invalidManual'))}
            />
          )}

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

function Scanner(props: {
  granted: boolean
  canAsk: boolean
  busy: boolean
  onRequest: () => void
  onManual: () => void
  onScanned: (result: BarcodeScanningResult) => void
}) {
  const { t } = useTranslation()
  const styles = useStyles()
  // Before the system prompt: why, then Continue (never "Allow", #656). Denied for good: a way to
  // the settings beside the link.
  if (!props.granted) {
    return (
      <Card>
        <View style={styles.gap}>
          <Text color="textMuted">
            {t(props.canAsk ? 'pairing.cameraRationale' : 'pairing.cameraDenied')}
          </Text>
          {props.canAsk ? (
            <Button label={t('common.continue')} variant="primary" onPress={props.onRequest} />
          ) : (
            <>
              <Button
                label={t('common.openSettings')}
                variant="primary"
                onPress={() => void Linking.openSettings()}
              />
              <Button label={t('pairing.typeManually')} onPress={props.onManual} />
            </>
          )}
        </View>
      </Card>
    )
  }
  return (
    <View style={styles.cameraFrame}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        onBarcodeScanned={props.busy ? undefined : props.onScanned}
      />
      <View style={styles.reticle} pointerEvents="none" />
      {props.busy ? (
        <View style={styles.overlay}>
          <Text color="accentText">{t('pairing.connecting')}</Text>
        </View>
      ) : null}
    </View>
  )
}

/**
 * For simulators and phones without a camera: the link `remote-harness pair` prints, typed or pasted
 * (#658). The URL keyboard, Go connects, and Connect waits for a link.
 */
function PasteForm({ busy, onSubmit }: { busy: boolean; onSubmit: (link: string) => void }) {
  const { t } = useTranslation()
  const { colors } = useTheme()
  const styles = useStyles()
  const [link, setLink] = useState('')
  const ready = link.trim().length > 0
  const submit = () => {
    if (ready && !busy) onSubmit(link.trim())
  }
  const paste = async () => {
    const text = await Clipboard.getStringAsync().catch(() => '')
    if (text.trim()) setLink(text.trim())
  }
  return (
    <Card>
      <View style={styles.gap}>
        <View style={styles.field}>
          <Text size="xs" color="textMuted">
            {t('pairing.linkLabel')}
          </Text>
          <TextInput
            value={link}
            onChangeText={setLink}
            placeholder="remoteharness://pair?v=2&…"
            placeholderTextColor={colors.textMuted}
            accessibilityLabel={t('pairing.linkLabel')}
            keyboardType="url"
            textContentType="URL"
            autoCapitalize="none"
            autoCorrect={false}
            spellCheck={false}
            returnKeyType="go"
            enablesReturnKeyAutomatically
            onSubmitEditing={submit}
            editable={!busy}
            style={styles.input}
          />
        </View>
        <View style={styles.pasteRow}>
          <Button
            label={t('pairing.paste')}
            icon={<ClipboardPaste size={16} color={colors.text} />}
            disabled={busy}
            onPress={() => void paste()}
          />
          <View style={styles.flex}>
            <Button
              label={t('pairing.connect')}
              variant="primary"
              loading={busy}
              disabled={!ready}
              onPress={submit}
            />
          </View>
        </View>
      </View>
    </Card>
  )
}

const useStyles = makeStyles((theme) => ({
  flex: { flex: 1 },
  content: { padding: space.lg, gap: space.lg },
  tabs: { flexDirection: 'row', gap: space.sm },
  guide: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  revoked: { flexDirection: 'row', alignItems: 'flex-start', gap: space.sm },
  gap: { gap: space.md },
  cameraFrame: {
    aspectRatio: 1,
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.colors.borderStrong,
    backgroundColor: theme.colors.surface,
  },
  reticle: {
    position: 'absolute',
    top: '18%',
    left: '18%',
    right: '18%',
    bottom: '18%',
    borderWidth: 2,
    borderColor: theme.colors.accent,
    borderRadius: radius.lg,
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.backdrop,
  },
  field: { gap: space.xs },
  pasteRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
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
