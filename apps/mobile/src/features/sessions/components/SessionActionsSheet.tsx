import type { Profile, Session } from '@remote-harness/protocol'
import {
  Bell,
  BellOff,
  Copy,
  Eye,
  EyeOff,
  FolderGit2,
  type LucideIcon,
  Pin,
  PinOff,
  Play,
  Power,
  Radio,
  RadioOff,
} from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { makeStyles, radius, space, useTheme } from '@/core/theme'
import { AgentBadge, Heading, Pressable, ProfileTag, Sheet, Text } from '@/ui'
import type { SessionAction, SessionActionItem } from '../actions'
import { sessionAgent } from '../agent'

const ICONS: Record<SessionAction, LucideIcon> = {
  close: Power,
  resume: Play,
  mute: BellOff,
  unmute: Bell,
  pin: Pin,
  unpin: PinOff,
  cleanup: FolderGit2,
  copyPath: Copy,
  hide: EyeOff,
  unhide: Eye,
  followLive: Radio,
  unfollowLive: RadioOff,
}

/** Sheet with a session's actions (long press or "More" on the list). */
export function SessionActionsSheet({
  session,
  profile,
  items,
  onSelect,
  onClose,
}: {
  session: Session | null
  profile: Pick<Profile, 'name' | 'color'> | undefined
  items: SessionActionItem[]
  onSelect: (action: SessionAction) => void
  onClose: () => void
}) {
  const { t } = useTranslation()
  const { colors } = useTheme()
  const styles = useStyles()
  const agent = session ? sessionAgent(session) : null
  return (
    <Sheet
      visible={session !== null}
      onClose={onClose}
      header={
        <View style={styles.header}>
          {agent ? <AgentBadge agent={agent} /> : null}
          <Heading numberOfLines={1} style={styles.title}>
            {session?.title || t('common.session')}
          </Heading>
          {profile ? <ProfileTag profile={profile} /> : null}
        </View>
      }
      contentStyle={styles.list}
    >
      {items.map((item) => {
        const Icon = ICONS[item.key]
        const color = item.destructive ? 'danger' : 'text'
        return (
          <Pressable
            key={item.key}
            accessibilityRole="menuitem"
            onPress={() => onSelect(item.key)}
            style={({ pressed }) => [styles.item, pressed && styles.pressed]}
          >
            <Icon size={18} color={item.destructive ? colors.danger : colors.textMuted} />
            <View style={styles.text}>
              <Text color={color}>{item.label}</Text>
              {item.detail ? (
                <Text size="xs" color="textMuted" numberOfLines={1}>
                  {item.detail}
                </Text>
              ) : null}
            </View>
          </Pressable>
        )
      })}
    </Sheet>
  )
}

const useStyles = makeStyles((theme) => ({
  header: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  // With the rows' own padding, their icons line up with the header.
  list: { gap: space.xxs, paddingHorizontal: space.lg },
  title: { flex: 1 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingVertical: space.md,
    paddingHorizontal: space.sm,
    borderRadius: radius.md,
  },
  pressed: { backgroundColor: theme.colors.surfaceRaised },
  text: { flex: 1, gap: 2 },
}))
