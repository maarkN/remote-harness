import { Bell, BellOff } from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { StyleSheet, Switch, View } from 'react-native'
import { selectProfiles, useConnectionStore, useDaemonClient } from '@/core/connection'
import { errorMessage } from '@/core/connection/error-message'
import { showFailure } from '@/core/feedback/status-store'
import type { TFunction } from '@/core/i18n/create'
import { readableTextColor, space, useTheme } from '@/core/theme'
import { Card, Heading, IconButton, Text } from '@/ui'
import { setMuted, useMuteStore } from './store'

function toggle(
  client: ReturnType<typeof useDaemonClient>,
  target: 'profile' | 'session',
  id: string,
  muted: boolean,
  t: TFunction,
) {
  if (!client) return
  setMuted(client, target, id, muted).catch((e: unknown) =>
    showFailure(t('mute.changeFailed'), errorMessage(e, t)),
  )
}

/** Per-profile switches for the settings screen. */
export function ProfileMuteCard() {
  const { t } = useTranslation()
  const { colors } = useTheme()
  const client = useDaemonClient()
  const profiles = useConnectionStore(selectProfiles)
  const mutedProfiles = useMuteStore((s) => s.profiles)
  return (
    <Card>
      <View style={styles.gap}>
        <Heading>{t('mute.notifications')}</Heading>
        {profiles.map((p) => {
          const muted = mutedProfiles.includes(p.id)
          return (
            <View key={p.id} style={styles.row}>
              <Text size="sm" style={{ color: readableTextColor(p.color, colors, false) ?? colors.text }}>
                {p.name}
              </Text>
              <Switch
                value={!muted}
                onValueChange={(on) => toggle(client, 'profile', p.id, !on, t)}
                accessibilityLabel={p.name}
                trackColor={{ true: colors.accent, false: colors.borderStrong }}
              />
            </View>
          )
        })}
      </View>
    </Card>
  )
}

/** Bell toggle for the session header. */
export function SessionMuteButton({ sessionId }: { sessionId: string }) {
  const { t } = useTranslation()
  const client = useDaemonClient()
  const muted = useMuteStore((s) => s.sessions.includes(sessionId))
  return (
    <IconButton
      icon={muted ? BellOff : Bell}
      label={muted ? t('mute.unmute') : t('mute.mute')}
      color={muted ? 'textDim' : 'textMuted'}
      onPress={() => toggle(client, 'session', sessionId, !muted, t)}
    />
  )
}

const styles = StyleSheet.create({
  gap: { gap: space.sm },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
})
