import type { LastActivity, Profile, Session } from '@remote-harness/protocol'
import {
  BellOff,
  ChevronRight,
  CornerDownRight,
  type LucideIcon,
  MessageSquare,
  Pencil,
  Pin,
  Radio,
  Wrench,
} from 'lucide-react-native'
import { memo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, View } from 'react-native'
import { useShallow } from 'zustand/react/shallow'
import { makeStyles, radius, space, useLargeText, useTheme } from '@/core/theme'
import { relativeTime, shortPath } from '@/core/utils/time'
import { AgentBadge, Badge, ProfileTag, Text } from '@/ui'
import { draftSummary } from '../../drafts/logic'
import { useDraftsStore } from '../../drafts/store'
import { SubagentIcons } from '../../subagents/SubagentIcons'
import { sessionAgent } from '../agent'
import { useSessionDensityStore } from '../density-store'
import { openSession } from '../open-session'
import { isWorktreePath } from '../summary'
import { StateBadge } from './StateBadge'

type Props = {
  session: Session
  /** The session's profile, for the tag (unknown profiles show their id in the muted color). */
  profile?: Pick<Profile, 'name' | 'color'>
  /** The session or its profile is muted. */
  muted?: boolean
  pendingPermissions?: number
  /** Other live sessions in the same git checkout. */
  sharedCheckout?: number
  /** The session is open in the detail pane. */
  selected?: boolean
  /** Keyboard navigation cursor (arrow keys) — may point to a session other than the open one. */
  keyboardFocused?: boolean
  /** Pinned to the top of the list on this device. */
  pinned?: boolean
  /** This phone follows the session's live status. */
  following?: boolean
  /** Long press opens the session's action sheet. */
  onLongPress?: () => void
  /** The subagent icons open the Subagents sheet; stable across renders. */
  onSubagents?: () => void
  /**
   * Screen reader actions, the alternative to swiping and long-pressing (#647); stable across
   * renders. Screen readers read the row as one element, so the subagent icons are one of them.
   */
  actions?: RowAction[]
}

export type RowAction = { name: string; label: string; run: () => void }

/**
 * One session: agent badge · title · relative time / folder · branch · worktree · shared checkout (in
 * large text mode the time and these items stack, one per line) /
 * last activity (expanded density) / draft (when there is one) / state pill · pending · read-only · profile tag · muted · subagent icons · background · chevron.
 */
export const SessionRow = memo(function SessionRow({
  session,
  profile,
  muted = false,
  pendingPermissions = 0,
  sharedCheckout = 0,
  selected = false,
  keyboardFocused = false,
  pinned = false,
  following = false,
  onLongPress,
  onSubagents,
  actions,
}: Props) {
  const { t } = useTranslation()
  const { colors } = useTheme()
  const styles = useStyles()
  const waiting = pendingPermissions > 0 || session.state === 'waiting'
  const [hovered, setHovered] = useState(false)
  const agent = sessionAgent(session)
  const expanded = useSessionDensityStore((s) => s.density === 'expanded')
  // Large text (#645): the time and the folder line's items stack, one per line, so the title gets
  // the whole width and nothing cuts anything else.
  const largeText = useLargeText()
  const time = (
    <Text size="xs" color="textMuted" numberOfLines={1}>
      {relativeTime(session.updatedAt, t)}
    </Text>
  )
  return (
    <Pressable
      onPress={() => openSession(session.id)}
      onLongPress={onLongPress}
      delayLongPress={350}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityActions={actions?.map(({ name, label }) => ({ name, label }))}
      onAccessibilityAction={(event) => {
        actions?.find((action) => action.name === event.nativeEvent.actionName)?.run()
      }}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      style={({ pressed }) => [
        styles.row,
        waiting && styles.waiting,
        selected && styles.selected,
        keyboardFocused && styles.keyboardFocused,
        hovered && styles.hovered,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.line}>
        {agent ? <AgentBadge agent={agent} /> : null}
        <Text weight="medium" numberOfLines={1} style={styles.title}>
          {session.title || t('common.session')}
        </Text>
        {largeText ? null : time}
      </View>
      <View style={largeText ? styles.stack : styles.line}>
        {largeText ? time : null}
        <Text size="xs" color="textMuted" numberOfLines={1} style={styles.shrink}>
          {shortPath(session.cwd)}
        </Text>
        {session.checkout?.branch ? (
          <Text
            size="xs"
            color="textMuted"
            numberOfLines={1}
            style={styles.shrink}
            accessibilityLabel={t('sessions.branch', { branch: session.checkout.branch })}
          >
            ⎇ {session.checkout.branch}
          </Text>
        ) : null}
        {isWorktreePath(session.cwd) ? (
          <Text size="xs" color="textMuted" numberOfLines={1} accessibilityLabel={t('sessions.worktree')}>
            ⌂ {t('sessions.worktree')}
          </Text>
        ) : null}
        {sharedCheckout > 0 ? (
          <Text size="xs" color="warning" numberOfLines={1}>
            {t('sessions.sharedCheckout', { count: sharedCheckout })}
          </Text>
        ) : null}
      </View>
      {expanded && session.lastActivity ? <ActivityLine activity={session.lastActivity} /> : null}
      <DraftLine sessionId={session.id} />
      <View style={styles.meta}>
        <StateBadge state={session.state} />
        {pendingPermissions > 0 ? (
          <Badge label={t('permissions.pending', { count: pendingPermissions })} tone="warning" />
        ) : null}
        {!session.controllable ? <Badge label={t('common.readOnly')} /> : null}
        <ProfileTag profile={profile ?? { name: session.profileId, color: '' }} />
        {pinned ? (
          <Pin size={12} color={colors.accentText} accessibilityLabel={t('sessionActions.pinned')} />
        ) : null}
        {following ? (
          <Radio size={12} color={colors.accentText} accessibilityLabel={t('liveFollow.following')} />
        ) : null}
        {muted ? <BellOff size={12} color={colors.textDim} accessibilityLabel={t('sessions.muted')} /> : null}
        {onSubagents ? <SubagentIcons subagents={session.subagents} onPress={onSubagents} /> : null}
        {session.backgroundTasks > 0 ? (
          <Badge label={t('sessions.background', { count: session.backgroundTasks })} tone="info" />
        ) : null}
        <View style={styles.spacer} />
        <ChevronRight size={16} color={colors.textDim} />
      </View>
    </Pressable>
  )
})

const ACTIVITY_ICON: Record<LastActivity['kind'], LucideIcon> = {
  user: CornerDownRight,
  assistant: MessageSquare,
  tool: Wrench,
}

/** Expanded density: what the session last did (prompt, reply or tool call), in up to two lines. */
function ActivityLine({ activity }: { activity: LastActivity }) {
  const { t } = useTranslation()
  const { colors } = useTheme()
  const styles = useStyles()
  const Icon = ACTIVITY_ICON[activity.kind]
  return (
    <View
      style={styles.activity}
      accessible
      accessibilityLabel={`${t(`sessions.lastActivity.${activity.kind}`, { text: activity.text })}, ${relativeTime(activity.at, t)}`}
    >
      <Icon size={12} color={colors.textDim} style={styles.activityIcon} />
      <Text size="xs" color="textMuted" numberOfLines={2} style={styles.activityText}>
        {activity.text}
      </Text>
      <Text size="xs" color="textMuted" numberOfLines={1}>
        {relativeTime(activity.at, t)}
      </Text>
    </View>
  )
}

/** `Draft: <start of the text>` while the session has an unsent prompt on this device. */
function DraftLine({ sessionId }: { sessionId: string }) {
  const { t } = useTranslation()
  const { colors } = useTheme()
  const styles = useStyles()
  const summary = useDraftsStore(useShallow((s) => draftSummary(s.drafts[sessionId])))
  if (!summary) return null
  const preview = 'text' in summary ? summary.text : t('drafts.photos', { count: summary.photos })
  return (
    <View style={styles.line} accessible accessibilityLabel={t('drafts.rowLabel', { preview })}>
      <Pencil size={11} color={colors.accentText} />
      <Text size="xs" color="accentText" numberOfLines={1} style={styles.shrink}>
        {t('drafts.label')}{' '}
        <Text size="xs" color="textMuted">
          {preview}
        </Text>
      </Text>
    </View>
  )
}

const useStyles = makeStyles((theme) => ({
  row: {
    gap: 5,
    marginHorizontal: space.lg,
    marginBottom: space.sm,
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderRadius: radius.lg + 2,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  waiting: { borderColor: theme.colors.warning },
  selected: { borderColor: theme.colors.accent, backgroundColor: theme.colors.accentSoft },
  keyboardFocused: { borderColor: theme.colors.accent },
  hovered: { backgroundColor: theme.colors.surfaceRaised },
  pressed: { opacity: 0.7 },
  line: { flexDirection: 'row', alignItems: 'center', gap: space.sm, minWidth: 0 },
  stack: { alignItems: 'flex-start', gap: space.xxs },
  title: { flex: 1 },
  shrink: { flexShrink: 1 },
  activity: { flexDirection: 'row', alignItems: 'flex-start', gap: space.sm, minWidth: 0 },
  activityIcon: { marginTop: 2 },
  activityText: { flex: 1 },
  meta: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.sm },
  spacer: { flex: 1 },
}))
