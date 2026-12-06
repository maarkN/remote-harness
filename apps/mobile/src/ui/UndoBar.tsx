import { TransientBar } from './TransientBar'

/** How long the bar offers its action before it goes away on its own. */
export const UNDO_MS = 5_000

/**
 * A short-lived bar at the bottom of a screen: what just happened and a way back ("Session hidden ·
 * Undo"). It leaves after `UNDO_MS` (never while a screen reader runs), once the action is tapped or
 * with Dismiss, and is announced to screen readers. Give each occurrence its own `id`: a new one
 * restarts the timer. It sits at the bottom of its host, `inset` points clear of the right edge.
 */
export function UndoBar({
  id,
  message,
  actionLabel,
  onAction,
  onDismiss,
  inset,
}: {
  id: string
  message: string
  actionLabel: string
  onAction: () => void
  onDismiss: () => void
  /** Room kept on the right (a floating button), in points. */
  inset?: number
}) {
  return (
    <TransientBar
      id={id}
      message={message}
      action={{ label: actionLabel, onPress: onAction }}
      ms={UNDO_MS}
      onDismiss={onDismiss}
      {...(inset ? { inset } : {})}
    />
  )
}
