import { Link } from 'expo-router'
import type { ComponentProps, ReactElement } from 'react'
import type { SessionAction, SessionActionItem } from '../actions'

type Symbol = NonNullable<ComponentProps<typeof Link.MenuAction>['icon']>

/** SF Symbols of the session menu's items. */
const SYMBOLS: Record<SessionAction, Symbol> = {
  close: 'power',
  resume: 'play',
  mute: 'bell.slash',
  unmute: 'bell',
  pin: 'pin',
  unpin: 'pin.slash',
  cleanup: 'trash',
  copyPath: 'doc.on.doc',
  hide: 'eye.slash',
  unhide: 'eye',
  followLive: 'dot.radiowaves.left.and.right',
  unfollowLive: 'antenna.radiowaves.left.and.right.slash',
}

/**
 * The native context menu of a session row on iOS (#651): touch and hold, or a secondary click on a
 * trackpad, shows the session's actions with the destructive ones last. The row stays the one that
 * opens the session on tap: the link only carries the menu (it never navigates by itself, its press
 * goes to the row, which ignores it).
 */
export function SessionContextMenu({
  sessionId,
  items,
  onSelect,
  children,
}: {
  sessionId: string
  items: SessionActionItem[]
  onSelect: (action: SessionAction) => void
  /** The row: a single element that handles its own press. */
  children: ReactElement
}) {
  return (
    <Link href={{ pathname: '/session/[id]', params: { id: sessionId } }} asChild>
      <Link.Trigger>{children}</Link.Trigger>
      <Link.Menu>
        {items.map((item) => (
          <Link.MenuAction
            key={item.key}
            icon={SYMBOLS[item.key]}
            destructive={item.destructive}
            subtitle={item.detail}
            onPress={() => onSelect(item.key)}
          >
            {item.label}
          </Link.MenuAction>
        ))}
      </Link.Menu>
    </Link>
  )
}
