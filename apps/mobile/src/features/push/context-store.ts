import type { PermissionRequestInfo, Session } from '@remote-harness/protocol'
import { NotificationContext } from '../../../modules/notification-context'
import { computerContext, mergeContext, parseContext, pruneContext } from './notification-context'

let lastWritten: string | null = null

function write(json: string): void {
  if (json === lastWritten) return
  try {
    NotificationContext?.setContext(json)
    lastWritten = json
  } catch {
    // Best effort: without it the pushes keep their plain text.
  }
}

function stored() {
  try {
    return parseContext(NotificationContext?.getContext() ?? null)
  } catch {
    return parseContext(null)
  }
}

/**
 * Saves one computer's sessions and pending tool permissions in the notification context the iOS
 * extension reads (#662), dropping the computers no longer paired. A no-op without the native
 * module (Android, older builds).
 */
export function saveNotificationContext(
  daemonId: string,
  data: { sessions: readonly Session[]; pending: readonly PermissionRequestInfo[] },
  paired: readonly string[],
): void {
  if (!NotificationContext) return
  const part = computerContext(data.sessions, data.pending)
  write(JSON.stringify(mergeContext(stored(), daemonId, part, paired)))
}

/** Keeps only the computers still paired (none after the last one was forgotten). */
export function pruneNotificationContext(paired: readonly string[]): void {
  if (!NotificationContext) return
  write(JSON.stringify(pruneContext(stored(), paired)))
}
