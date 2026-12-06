import type { Profile } from '@remote-harness/protocol'
import { ChevronRight } from 'lucide-react-native'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, StyleSheet, Switch, View } from 'react-native'
import { selectProfiles, useConnectionStore, useDaemonClient } from '@/core/connection'
import { errorMessage } from '@/core/connection/error-message'
import { showFailure } from '@/core/feedback/status-store'
import { makeStyles, radius, readableTextColor, space, useTheme } from '@/core/theme'
import { AGENT_NAMES } from '@/core/theme/agents'
import { shortPath } from '@/core/utils/time'
import { profileAgent, profileDetail } from '@/features/lifecycle/new-session'
import { useLiveFollowStore } from '@/features/live-status/follow-store'
import { useLiveStatusSettings } from '@/features/live-status/settings-store'
import { setAutoFollow } from '@/features/live-status/use-live-follow'
import { setMuted, useMuteStore } from '@/features/mute/store'
import { creditsLeft, formatCredits, providerName } from '@/features/providers/logic'
import { ProfileProviderChip } from '@/features/providers/ProfileProviderChip'
import { useProviderStatus } from '@/features/providers/use-provider'
import { AgentBadge, Card, Heading, Sheet, Text } from '@/ui'

/** Settings → Profiles: badge · name · `Claude Code · ~/.claude · alias personal`; tap for details. */
export function ProfilesCard() {
  const { t } = useTranslation()
  const { colors } = useTheme()
  const styles = useStyles()
  const profiles = useConnectionStore(selectProfiles)
  const hello = useConnectionStore((s) => s.hello)
  const [selected, setSelected] = useState<Profile | null>(null)
  return (
    <Card>
      <View style={layout.gap}>
        <Heading>{t('settings.profiles')}</Heading>
        {profiles.map((p) => (
          <Pressable
            key={p.id}
            accessibilityRole="button"
            onPress={() => setSelected(p)}
            style={({ pressed }) => [styles.row, pressed && layout.pressed]}
          >
            <AgentBadge agent={profileAgent(p)} />
            <View style={layout.flex}>
              <View style={layout.nameRow}>
                <Text
                  weight="medium"
                  numberOfLines={1}
                  style={[layout.shrink, { color: readableTextColor(p.color, colors, false) ?? colors.text }]}
                >
                  {p.name}
                </Text>
                <ProfileProviderChip profile={p} />
              </View>
              <Text size="xs" color="textMuted" numberOfLines={1}>
                {profileDetail(p)} · {t('settings.alias', { alias: p.id })}
              </Text>
            </View>
            <ChevronRight size={16} color={colors.textDim} />
          </Pressable>
        ))}
        {hello && profiles.length === 0 ? (
          <Text size="sm" color="textMuted">
            {t('settings.noProfiles')}
          </Text>
        ) : null}
      </View>
      <ProfileDetailsSheet profile={selected} onClose={() => setSelected(null)} />
    </Card>
  )
}

function ProfileDetailsSheet({
  profile: requested,
  onClose,
}: {
  profile: Profile | null
  onClose: () => void
}) {
  const { t } = useTranslation()
  // The last profile stays drawn while the sheet slides away.
  const [last, setLast] = useState(requested)
  if (requested && requested !== last) setLast(requested)
  const profile = requested ?? last
  const { colors } = useTheme()
  const client = useDaemonClient()
  const muted = useMuteStore((s) => (profile ? s.profiles.includes(profile.id) : false))
  const toggle = (on: boolean) => {
    if (!client || !profile) return
    setMuted(client, 'profile', profile.id, !on).catch((error: unknown) =>
      showFailure(t('mute.changeFailed'), errorMessage(error, t)),
    )
  }
  return (
    <Sheet
      visible={requested !== null}
      onClose={onClose}
      header={
        profile ? (
          <View style={layout.header}>
            <AgentBadge agent={profileAgent(profile)} />
            <Text
              weight="bold"
              accessibilityRole="header"
              numberOfLines={1}
              style={[layout.flex, { color: readableTextColor(profile.color, colors, true) ?? colors.text }]}
            >
              {profile.name}
            </Text>
          </View>
        ) : null
      }
      contentStyle={layout.details}
    >
      {profile ? (
        <>
          <DetailRow label={t('settings.profileAgent')} value={AGENT_NAMES[profileAgent(profile)]} />
          <DetailRow label={t('settings.profileAlias')} value={profile.id} />
          <DetailRow label={t('settings.profileConfigDir')} value={shortPath(profile.configDir)} />
          <ProviderRows profile={profile} />
          <View style={layout.between}>
            <Text size="sm">{t('settings.profileNotifications')}</Text>
            <Switch
              value={!muted}
              onValueChange={toggle}
              accessibilityLabel={t('settings.profileNotifications')}
              trackColor={{ true: colors.accent, false: colors.borderStrong }}
            />
          </View>
          <AutoFollowRow profileId={profile.id} />
        </>
      ) : null}
    </Sheet>
  )
}

/** "Follow new sessions": live status of the profile's new sessions on this phone (daemon permitting). */
function AutoFollowRow({ profileId }: { profileId: string }) {
  const { t } = useTranslation()
  const { colors } = useTheme()
  const supported = useLiveFollowStore((s) => s.supported)
  const liveEnabled = useLiveStatusSettings((s) => s.enabled)
  const enabled = useLiveFollowStore((s) => s.autoFollowProfiles.includes(profileId))
  if (!supported || !liveEnabled) return null
  return (
    <View style={layout.between}>
      <View style={layout.flex}>
        <Text size="sm">{t('liveFollow.autoFollow')}</Text>
        <Text size="xs" color="textMuted">
          {t('liveFollow.autoFollowHint')}
        </Text>
      </View>
      <Switch
        value={enabled}
        onValueChange={(on) =>
          void setAutoFollow(profileId, on).catch((error: unknown) =>
            showFailure(t('liveFollow.changeFailed'), errorMessage(error, t)),
          )
        }
        accessibilityLabel={t('liveFollow.autoFollow')}
        trackColor={{ true: colors.accent, false: colors.borderStrong }}
      />
    </View>
  )
}

/** Provider, default model and credits left (or the hint to store the key); nothing for the Anthropic account. */
function ProviderRows({ profile }: { profile: Profile }) {
  const { t } = useTranslation()
  const name = providerName(profile)
  const status = useProviderStatus(name ? profile.id : null)
  if (!name) return null
  const left = creditsLeft(status.data?.credits)
  const credits = !status.data
    ? '…'
    : !status.data.hasKey
      ? t('settings.keyMissing', { profile: profile.id })
      : left !== null
        ? t('settings.creditsLeft', { amount: formatCredits(left) })
        : t('settings.creditsUnknown')
  return (
    <>
      <DetailRow label={t('settings.profileProvider')} value={name} />
      <DetailRow
        label={t('settings.profileModel')}
        value={profile.provider?.model ?? t('newSession.modelDefault')}
      />
      <DetailRow label={t('settings.profileCredits')} value={credits} />
    </>
  )
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={layout.between}>
      <Text size="sm" color="textMuted">
        {label}
      </Text>
      <Text size="sm" selectable numberOfLines={1} style={layout.value}>
        {value}
      </Text>
    </View>
  )
}

const layout = StyleSheet.create({
  gap: { gap: space.xs },
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  details: { gap: space.md },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  shrink: { flexShrink: 1 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: space.md },
  value: { flexShrink: 1, textAlign: 'right' },
})

const useStyles = makeStyles(() => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingVertical: space.sm,
    paddingHorizontal: space.xs,
    borderRadius: radius.md,
  },
}))
