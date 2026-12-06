import type { PushTestResult } from '@remote-harness/protocol'
import { ChevronRight } from 'lucide-react-native'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Linking, StyleSheet, Switch, View } from 'react-native'
import { useShallow } from 'zustand/react/shallow'
import { selectProfiles, useConnectionStore, useDaemonClient } from '@/core/connection'
import { errorMessage } from '@/core/connection/error-message'
import { showFailure } from '@/core/feedback/status-store'
import { makeStyles, readableTextColor, space, useTheme } from '@/core/theme'
import {
  setLiveStatusEnabled,
  setLiveStatusShowTask,
  useLiveStatusSettings,
} from '@/features/live-status/settings-store'
import { setMuted, useMuteStore } from '@/features/mute/store'
import { askForNotifications } from '@/features/push/permission'
import { setPushEnabled, usePushSettings } from '@/features/push/push-settings-store'
import { usePushState } from '@/features/push/push-state'
import { canTestPush, pushIssue } from '@/features/push/summary'
import { useSessionsStore } from '@/features/sessions/store'
import { Badge, Button, Card, Heading, Pressable, Sheet, Text } from '@/ui'
import { mutedSummary } from './summary'

/**
 * Settings → Notifications: the per-phone push toggle (with the push status and test while on),
 * the live status toggle (with its opt-in current task while on) and the Muted row that opens the
 * profiles and sessions sheet.
 */
export function NotificationsCard() {
  const { t } = useTranslation()
  const { colors } = useTheme()
  const styles = useStyles()
  const pushEnabled = usePushSettings((s) => s.enabled)
  const liveEnabled = useLiveStatusSettings((s) => s.enabled)
  const liveShowTask = useLiveStatusSettings((s) => s.showTask)
  const mutedProfiles = useMuteStore((s) => s.profiles)
  const mutedSessions = useMuteStore((s) => s.sessions)
  const [mutedOpen, setMutedOpen] = useState(false)
  return (
    <Card>
      <View style={layout.gap}>
        <Heading>{t('settings.notifications')}</Heading>
        <ToggleRow
          title={t('settings.push')}
          hint={t('settings.pushHint')}
          value={pushEnabled}
          onChange={(value) => void setPushEnabled(value)}
        />
        {pushEnabled ? <PushStatus /> : null}
        <ToggleRow
          title={t('settings.liveStatus')}
          hint={t('settings.liveStatusHint')}
          value={liveEnabled}
          onChange={(value) => void setLiveStatusEnabled(value)}
        />
        {liveEnabled ? (
          <ToggleRow
            title={t('settings.liveTask')}
            hint={t('settings.liveTaskHint')}
            value={liveShowTask}
            onChange={(value) => void setLiveStatusShowTask(value)}
          />
        ) : null}
        <Pressable
          accessibilityRole="button"
          onPress={() => setMutedOpen(true)}
          style={({ pressed }) => [styles.row, pressed && layout.pressed]}
        >
          <View style={layout.flex}>
            <Text size="sm">{t('settings.muted')}</Text>
            <Text size="xs" color="textMuted">
              {mutedSummary({ profiles: mutedProfiles.length, sessions: mutedSessions.length }, t)}
            </Text>
          </View>
          <ChevronRight size={16} color={colors.textDim} />
        </Pressable>
      </View>
      <MutedSheet visible={mutedOpen} onClose={() => setMutedOpen(false)} />
    </Card>
  )
}

function ToggleRow({
  title,
  hint,
  value,
  onChange,
}: {
  title: string
  hint: string
  value: boolean
  onChange: (value: boolean) => void
}) {
  const { colors } = useTheme()
  const styles = useStyles()
  return (
    <View style={styles.row}>
      <View style={layout.flex}>
        <Text size="sm">{title}</Text>
        <Text size="xs" color="textMuted">
          {hint}
        </Text>
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        accessibilityLabel={title}
        trackColor={{ true: colors.accent, false: colors.borderStrong }}
      />
    </View>
  )
}

/** How pushes reach this phone, what is missing, and a test notification. */
function PushStatus() {
  const { t } = useTranslation()
  const client = useDaemonClient()
  const mode = useConnectionStore((s) => s.hello?.push?.mode ?? null)
  const phone = usePushState()
  const [testing, setTesting] = useState(false)
  const [result, setResult] = useState<PushTestResult | null>(null)
  const issue = pushIssue(mode, phone)
  const off = mode === 'off'

  const test = async () => {
    if (!client || !phone.token) return
    setTesting(true)
    setResult(null)
    try {
      const reply = await client.request({ type: 'push.test', fcmToken: phone.token })
      setResult(reply.type === 'push.testResult' ? reply.result : 'failed')
    } catch {
      setResult('failed')
    } finally {
      setTesting(false)
    }
  }

  return (
    <View style={layout.status}>
      <View style={layout.between}>
        <Text size="xs" color="textMuted">
          {t('pushSettings.computer')} · {t(`pushSettings.modes.${mode ?? 'unknown'}`)}
        </Text>
        <Badge
          label={t(`pushSettings.status.${off ? 'off' : issue ? 'issue' : 'ready'}`)}
          tone={off ? 'muted' : issue ? 'warning' : 'success'}
          dot
        />
      </View>
      <Text size="xs" color="textMuted">
        {t('pushSettings.phone')} · {t(`pushSettings.permission.${phone.permission}`)}
      </Text>
      {issue ? (
        <Text size="sm" color="textMuted">
          {t(`pushSettings.issues.${issue}`)}
        </Text>
      ) : null}
      <View style={layout.actions}>
        {/* Never asked: the system prompt, from the user's tap (#656). */}
        {issue === 'permissionNotAsked' ? (
          <Button
            label={t('common.requestAccess')}
            variant="ghost"
            compact
            onPress={() => void askForNotifications()}
          />
        ) : null}
        {issue === 'permissionDenied' ? (
          <Button
            label={t('common.openSettings')}
            variant="ghost"
            compact
            onPress={() => void Linking.openSettings()}
          />
        ) : null}
        {canTestPush(mode, phone) ? (
          <Button
            label={testing ? t('pushSettings.testing') : t('pushSettings.test')}
            variant="ghost"
            compact
            disabled={testing}
            onPress={() => void test()}
          />
        ) : null}
      </View>
      {result ? (
        <Text size="sm" color={result === 'sent' ? 'success' : 'warning'} accessibilityLiveRegion="polite">
          {t(`pushSettings.results.${result}`)}
        </Text>
      ) : null}
    </View>
  )
}

/** Per-profile switches and the muted sessions, each unmutable. */
function MutedSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { t } = useTranslation()
  const { colors } = useTheme()
  const client = useDaemonClient()
  const profiles = useConnectionStore(selectProfiles)
  const mutedProfiles = useMuteStore((s) => s.profiles)
  const mutedSessions = useMuteStore((s) => s.sessions)
  // Titles of the muted sessions only: other sessions working do not re-render the sheet.
  const titles = useSessionsStore(useShallow((s) => mutedSessions.map((id) => s.sessions[id]?.title ?? '')))
  const change = (target: 'profile' | 'session', id: string, muted: boolean) => {
    if (!client) return
    setMuted(client, target, id, muted).catch((error: unknown) =>
      showFailure(t('mute.changeFailed'), errorMessage(error, t)),
    )
  }
  return (
    <Sheet visible={visible} onClose={onClose} title={t('settings.muted')} contentStyle={layout.gap}>
      <Text size="xs" color="textMuted">
        {t('settings.profiles')}
      </Text>
      {profiles.map((p) => {
        const muted = mutedProfiles.includes(p.id)
        return (
          <View key={p.id} style={layout.between}>
            <Text size="sm" style={{ color: readableTextColor(p.color, colors, false) ?? colors.text }}>
              {p.name}
            </Text>
            <Switch
              value={!muted}
              onValueChange={(on) => change('profile', p.id, !on)}
              accessibilityLabel={p.name}
              trackColor={{ true: colors.accent, false: colors.borderStrong }}
            />
          </View>
        )
      })}
      {mutedSessions.length > 0 ? (
        <Text size="xs" color="textMuted" style={layout.sectionGap}>
          {t('settings.mutedSessionsTitle')}
        </Text>
      ) : null}
      {mutedSessions.map((id, index) => (
        <View key={id} style={layout.between}>
          <Text size="sm" numberOfLines={1} style={layout.flex}>
            {titles[index] || t('common.session')}
          </Text>
          <Button
            label={t('mute.unmute')}
            variant="ghost"
            compact
            onPress={() => change('session', id, false)}
          />
        </View>
      ))}
    </Sheet>
  )
}

const layout = StyleSheet.create({
  gap: { gap: space.sm },
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: space.md },
  status: { gap: space.xs, paddingLeft: space.md },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  sectionGap: { marginTop: space.sm },
})

const useStyles = makeStyles(() => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.xs },
}))
