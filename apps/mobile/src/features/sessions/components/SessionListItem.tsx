import type { Profile, Session } from '@remote-harness/protocol'
import {
  Bell,
  BellOff,
  Ellipsis,
  Eye,
  EyeOff,
  type LucideIcon,
  Pin,
  PinOff,
  Power,
  Radio,
  RadioOff,
} from 'lucide-react-native'
import { memo, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Platform } from 'react-native'
import { rowAccessibilityActions, type SessionAction, sessionActions, swipeSides } from '../actions'
import { SessionContextMenu } from './SessionContextMenu'
import { type RowAction, SessionRow } from './SessionRow'
import { closeOpenRow, type SwipeAction, SwipeableRow, type SwipeTone } from './SwipeableRow'

export type SwipeKey = SessionAction | 'more'

const SWIPE_LOOK: Record<SwipeKey, { icon: LucideIcon; tone: SwipeTone }> = {
  close: { icon: Power, tone: 'danger' },
  hide: { icon: EyeOff, tone: 'muted' },
  unhide: { icon: Eye, tone: 'info' },
  more: { icon: Ellipsis, tone: 'muted' },
  mute: { icon: BellOff, tone: 'accent' },
  unmute: { icon: Bell, tone: 'accent' },
  pin: { icon: Pin, tone: 'info' },
  unpin: { icon: PinOff, tone: 'info' },
  // Never on a swipe side; listed so the record stays exhaustive.
  resume: { icon: Power, tone: 'muted' },
  cleanup: { icon: Power, tone: 'muted' },
  copyPath: { icon: Power, tone: 'muted' },
  followLive: { icon: Radio, tone: 'accent' },
  unfollowLive: { icon: RadioOff, tone: 'accent' },
}

type Props = {
  session: Session
  profile: Profile | undefined
  muted: boolean
  pinned: boolean
  /** Hidden from the list: only shown under the Hidden filter, with Show instead of Hide. */
  hidden: boolean
  following: boolean
  /** The daemon can follow this session's live status (the menu offers Follow / Stop following). */
  followOffered: boolean
  pendingPermissions: number
  sharedCheckout: number
  selected: boolean
  keyboardFocused: boolean
  /** Stable across renders (the list passes the same function to every row). */
  onAction: (session: Session, action: SwipeKey) => void
  /** Stable across renders: the action sheet (Android's long press; "More" everywhere). */
  onLongPress: (session: Session) => void
  /** Stable across renders: opens the session's Subagents sheet. */
  onSubagents: (session: Session) => void
}

/**
 * One row of the session list (swipe actions and the row, whose card shows its subagents as
 * icons). A long press opens the native context menu on iOS (#651) and the action sheet on Android.
 * Memoized on plain props, so an update of one session re-renders only its own row.
 */
export const SessionListItem = memo(function SessionListItem({
  session,
  profile,
  muted,
  pinned,
  hidden,
  following,
  followOffered,
  pendingPermissions,
  sharedCheckout,
  selected,
  keyboardFocused,
  onAction,
  onLongPress,
  onSubagents,
}: Props) {
  const { t } = useTranslation()
  const { start, end, actions } = useMemo(() => {
    const sides = swipeSides(session, { muted, pinned, hidden })
    const action = (key: SwipeKey): SwipeAction => ({
      key,
      label: t(`sessionActions.short.${key}` as const),
      ...SWIPE_LOOK[key],
      onPress: () => onAction(session, key),
    })
    // The same actions for screen readers (#647): swiping and the long press have no other way in.
    const actions = rowAccessibilityActions(sides, session.subagents.length > 0).map(
      (key): RowAction =>
        key === 'subagents'
          ? { name: key, label: t('subagents.title'), run: () => onSubagents(session) }
          : {
              name: key,
              label: key === 'more' ? t('a11y.moreActions') : t(`sessionActions.short.${key}` as const),
              run: () => onAction(session, key),
            },
    )
    return { start: sides.start.map(action), end: sides.end.map(action), actions }
  }, [session, muted, pinned, hidden, t, onAction, onSubagents])
  const longPress = useMemo(
    () => () => {
      closeOpenRow()
      onLongPress(session)
    },
    [session, onLongPress],
  )
  const subagentsPress = useMemo(() => () => onSubagents(session), [session, onSubagents])
  const menu = useMemo(
    () =>
      Platform.OS === 'ios'
        ? sessionActions(session, { muted, pinned, hidden, liveFollow: followOffered ? following : null }, t)
        : [],
    [session, muted, pinned, hidden, followOffered, following, t],
  )
  const select = useMemo(() => (action: SessionAction) => onAction(session, action), [session, onAction])
  const row = (
    <SessionRow
      session={session}
      profile={profile}
      muted={muted}
      pinned={pinned}
      following={following}
      pendingPermissions={pendingPermissions}
      sharedCheckout={sharedCheckout}
      selected={selected}
      keyboardFocused={keyboardFocused}
      onLongPress={Platform.OS === 'ios' ? undefined : longPress}
      onSubagents={subagentsPress}
      actions={actions}
    />
  )
  return (
    <SwipeableRow start={start} end={end}>
      {Platform.OS === 'ios' ? (
        <SessionContextMenu sessionId={session.id} items={menu} onSelect={select}>
          {row}
        </SessionContextMenu>
      ) : (
        row
      )}
    </SwipeableRow>
  )
})
