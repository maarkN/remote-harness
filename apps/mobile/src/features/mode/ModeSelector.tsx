import type { CodexPreset, PermissionMode, SelectableMode } from '@remote-harness/protocol'
import * as Haptics from 'expo-haptics'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert, Modal, Platform, Pressable, View } from 'react-native'
import { useDaemonClient } from '@/core/connection'
import { errorMessage } from '@/core/connection/error-message'
import { showFailure } from '@/core/feedback/status-store'
import { keys, useKeyCommand } from '@/core/keyboard/key-commands'
import { makeStyles, radius, space, useTheme } from '@/core/theme'
import { agentLabel } from '@/features/sessions/agent'
import { Button, Heading, PopupMenu, SheetFrame, Text } from '@/ui'
import {
  CODEX_PRESETS,
  codexPermissionsLabel,
  codexPermissionsTone,
  codexPresetKey,
  codexPresetOf,
  SELECTABLE_MODES,
} from './modes'

export function ModeSelector({
  sessionId,
  mode,
  disabled,
}: {
  sessionId: string
  mode: PermissionMode | null
  disabled?: boolean
}) {
  const { t } = useTranslation()
  const { colors } = useTheme()
  const styles = useStyles()
  const client = useDaemonClient()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  // Esc closes the picker without leaving the screen (#654); while switching it only waits.
  useKeyCommand(
    { input: keys.keyInputEscape },
    () => {
      if (!busy) setOpen(false)
    },
    open,
  )

  const apply = async (target: SelectableMode) => {
    if (!client) return
    setBusy(true)
    try {
      await client.request({ type: 'session.setMode', sessionId, mode: target })
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      setOpen(false)
    } catch (e) {
      const message = errorMessage(e, t, {
        session_busy: t('mode.errors.sessionBusy'),
        not_controllable: t('mode.errors.notControllable'),
      })
      showFailure(t('mode.changeFailed'), message)
    } finally {
      setBusy(false)
    }
  }

  const choose = (target: SelectableMode) => {
    if (target === mode) return setOpen(false)
    if (target !== 'auto') return void apply(target)
    const agent = agentLabel(null, t, { sentence: true })
    Alert.alert(t('mode.autoConfirmTitle'), t('mode.autoConfirmBody', { agent }), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('mode.autoConfirm'), style: 'destructive', onPress: () => void apply('auto') },
    ])
  }

  const tone =
    mode === 'auto' || mode === 'bypassPermissions'
      ? colors.danger
      : mode === 'plan'
        ? colors.info
        : mode === 'acceptEdits'
          ? colors.accent
          : colors.textMuted

  const label = mode ? t(`mode.labels.${mode}`) : '—'
  const a11yLabel = mode ? t('a11y.mode', { mode: t(`mode.labels.${mode}`) }) : t('mode.title')

  // iOS: a pop-up button with the system menu (#651); Android keeps the picker below.
  if (Platform.OS === 'ios') {
    return (
      <PopupMenu
        title={t('mode.title')}
        options={SELECTABLE_MODES.map((m) => ({ value: m, label: t(`mode.labels.${m}`) }))}
        selected={SELECTABLE_MODES.find((m) => m === mode) ?? null}
        onSelect={choose}
        disabled={disabled || busy}
        hitSlop={PILL_SLOP}
      >
        <View
          accessible
          accessibilityRole="button"
          accessibilityLabel={a11yLabel}
          style={[styles.pill, { borderColor: tone, opacity: disabled || busy ? 0.4 : 1 }]}
        >
          <Text size="xs" weight="medium" style={{ color: tone }}>
            {label}
          </Text>
        </View>
      </PopupMenu>
    )
  }

  return (
    <>
      <Pressable
        disabled={disabled}
        onPress={() => setOpen(true)}
        hitSlop={PILL_SLOP}
        style={[styles.pill, { borderColor: tone, opacity: disabled ? 0.4 : 1 }]}
        accessibilityRole="button"
        accessibilityLabel={a11yLabel}
      >
        <Text size="xs" weight="medium" style={{ color: tone }}>
          {label}
        </Text>
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <SheetFrame onClose={() => setOpen(false)} style={styles.backdrop} sheetStyle={styles.sheet}>
          <Heading>{t('mode.title')}</Heading>
          <Text size="xs" color="textMuted">
            {t('mode.hint')}
          </Text>
          {SELECTABLE_MODES.map((m) => (
            <Pressable
              key={m}
              disabled={busy}
              onPress={() => choose(m)}
              accessibilityRole="radio"
              accessibilityLabel={t(`mode.labels.${m}`)}
              accessibilityHint={t(`mode.hints.${m}`)}
              accessibilityState={{ checked: m === mode, disabled: busy }}
              style={[styles.option, m === mode && styles.selected]}
            >
              <Text weight="medium" color={m === 'auto' ? 'danger' : 'text'}>
                {m === mode ? '● ' : '○ '}
                {t(`mode.labels.${m}`)}
              </Text>
              <Text size="xs" color="textMuted">
                {t(`mode.hints.${m}`)}
              </Text>
            </Pressable>
          ))}
          <Button
            label={busy ? t('mode.switching') : t('common.close')}
            variant="ghost"
            disabled={busy}
            onPress={() => setOpen(false)}
          />
        </SheetFrame>
      </Modal>
    </>
  )
}

/**
 * Codex's permission profile in the place of the mode chip (the approval policy when the profile is
 * unknown). On a controllable session it opens the two presets the app may pick; full access stays a
 * terminal-only choice.
 */
export function CodexPermissionsChip({
  sessionId,
  profile,
  policy,
  disabled,
}: {
  sessionId: string
  profile: string | null
  policy: string | null
  disabled?: boolean
}) {
  const { t } = useTranslation()
  const { colors } = useTheme()
  const styles = useStyles()
  const client = useDaemonClient()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  // Esc closes the picker without leaving the screen (#654); while switching it only waits.
  useKeyCommand(
    { input: keys.keyInputEscape },
    () => {
      if (!busy) setOpen(false)
    },
    open,
  )
  const tone = codexPermissionsTone(profile, policy)
  const color = tone === 'danger' ? colors.danger : tone === 'accent' ? colors.accentText : colors.textMuted
  const label = codexPermissionsLabel(profile, policy, t)
  const current = codexPresetOf(profile)
  const policyText = policy ?? t('mode.unknownPolicy')

  const apply = async (target: CodexPreset) => {
    if (target === current) return setOpen(false)
    if (!client) return
    setBusy(true)
    try {
      await client.request({ type: 'session.setMode', sessionId, mode: target })
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      setOpen(false)
    } catch (e) {
      const message = errorMessage(e, t, {
        session_busy: t('mode.errors.sessionBusy'),
        not_controllable: t('mode.errors.notControllable'),
      })
      showFailure(t('mode.changeFailed'), message)
    } finally {
      setBusy(false)
    }
  }

  if (Platform.OS === 'ios') {
    return (
      <PopupMenu
        title={t('mode.approvalPolicy', { policy: policyText })}
        options={CODEX_PRESETS.map((preset) => ({
          value: preset,
          label: t(`mode.codex.labels.${codexPresetKey(preset)}`),
        }))}
        selected={current}
        onSelect={(preset) => void apply(preset)}
        disabled={disabled || busy}
        hitSlop={PILL_SLOP}
      >
        <View
          accessible
          accessibilityRole="button"
          accessibilityLabel={t('mode.codex.a11y', { profile: label, policy: policyText })}
          style={[
            styles.pill,
            { borderColor: tone === 'accent' ? colors.accent : color, opacity: disabled || busy ? 0.4 : 1 },
          ]}
        >
          <Text size="xs" weight="medium" style={{ color }}>
            {label}
          </Text>
        </View>
      </PopupMenu>
    )
  }

  return (
    <>
      <Pressable
        disabled={disabled}
        onPress={() => setOpen(true)}
        hitSlop={PILL_SLOP}
        accessibilityRole="button"
        accessibilityLabel={t('mode.codex.a11y', { profile: label, policy: policyText })}
        style={[
          styles.pill,
          { borderColor: tone === 'accent' ? colors.accent : color, opacity: disabled ? 0.4 : 1 },
        ]}
      >
        <Text size="xs" weight="medium" style={{ color }}>
          {label}
        </Text>
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <SheetFrame onClose={() => setOpen(false)} style={styles.backdrop} sheetStyle={styles.sheet}>
          <Heading>{t('mode.codex.title')}</Heading>
          <Text size="xs" color="textMuted">
            {t('mode.codex.hint')}
          </Text>
          <Text size="xs" color="textMuted">
            {t('mode.approvalPolicy', { policy: policyText })}
          </Text>
          {CODEX_PRESETS.map((preset) => (
            <Pressable
              key={preset}
              disabled={busy}
              onPress={() => void apply(preset)}
              accessibilityRole="radio"
              accessibilityLabel={t(`mode.codex.labels.${codexPresetKey(preset)}`)}
              accessibilityHint={t(`mode.codex.hints.${codexPresetKey(preset)}`)}
              accessibilityState={{ checked: preset === current, disabled: busy }}
              style={[styles.option, preset === current && styles.selected]}
            >
              <Text weight="medium">
                {preset === current ? '● ' : '○ '}
                {t(`mode.codex.labels.${codexPresetKey(preset)}`)}
              </Text>
              <Text size="xs" color="textMuted">
                {t(`mode.codex.hints.${codexPresetKey(preset)}`)}
              </Text>
            </Pressable>
          ))}
          <Text size="xs" color="textMuted">
            {t('mode.codex.fullAccessNote')}
          </Text>
          <Button
            label={busy ? t('mode.switching') : t('common.close')}
            variant="ghost"
            disabled={busy}
            onPress={() => setOpen(false)}
          />
        </SheetFrame>
      </Modal>
    </>
  )
}

/** Extra touch area around the mode pill. */
const PILL_SLOP = 8

const useStyles = makeStyles((theme) => ({
  // At least 28 pt tall, and the slop takes touches 8 pt around it (#648).
  pill: {
    minHeight: 28,
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: space.sm,
    paddingVertical: 3,
  },
  backdrop: { flex: 1, backgroundColor: theme.colors.backdrop, justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: theme.colors.surface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    padding: space.xl,
    gap: space.sm,
    borderTopWidth: 1,
    borderColor: theme.colors.border,
  },
  option: {
    padding: space.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    gap: 2,
  },
  selected: { borderColor: theme.colors.accent, backgroundColor: theme.colors.accentSoft },
}))
