import type { Profile, Session } from '@remote-harness/protocol'
import {
  Bell,
  BellOff,
  Ellipsis,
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
import { rowAccessibilityActions, type SessionAction, swipeSides } from '../actions'
import { type RowAction, SessionRow } from './SessionRow'
import { closeOpenRow, type SwipeAction, SwipeableRow, type SwipeTone } from './SwipeableRow'

export type SwipeKey = SessionAction | 'more'

const SWIPE_LOOK: Record<SwipeKey, { icon: LucideIcon; tone: SwipeTone }> = {
  close: { icon: Power, tone: 'danger' },
  hide: { icon: EyeOff, tone: 'muted' },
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
  following: boolean
  pendingPermissions: number
  sharedCheckout: number
  selected: boolean
  keyboardFocused: boolean
  /** Stable across renders (the list passes the same function to every row). */
  onAction: (session: Session, action: SwipeKey) => void
  /** Stable across renders. */
  onLongPress: (session: Session) => void
  /** Stable across renders: opens the session's Subagents sheet. */
  onSubagents: (session: Session) => void
}

/**
 * One row of the session list (swipe actions and the row, whose card shows its subagents as
 * icons). Memoized on plain props, so an update of one session re-renders only its own row.
 */
export const SessionListItem = memo(function SessionListItem({
  session,
  profile,
  muted,
  pinned,
  following,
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
    const sides = swipeSides(session, { muted, pinned })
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
  }, [session, muted, pinned, t, onAction, onSubagents])
  const longPress = useMemo(
    () => () => {
      closeOpenRow()
      onLongPress(session)
    },
    [session, onLongPress],
  )
  const subagentsPress = useMemo(() => () => onSubagents(session), [session, onSubagents])
  return (
    <SwipeableRow start={start} end={end}>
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
        onLongPress={longPress}
        onSubagents={subagentsPress}
        actions={actions}
      />
    </SwipeableRow>
  )
})
