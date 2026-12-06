/**
 * Where a Home Screen quick action goes (#666): the static `newSession` and `waiting` ones of the
 * Info.plist (`STATIC_QUICK_ACTIONS` in `app.config.ts`), or a live session published from the list
 * kept for Siri (`remoteharness://session/<id>`). `null` for anything else.
 */
export type QuickActionTarget =
  | { kind: 'newSession' }
  | { kind: 'waiting' }
  | { kind: 'session'; sessionId: string }

export function quickActionTarget(
  action: { type?: unknown; url?: unknown } | null,
): QuickActionTarget | null {
  if (!action) return null
  switch (action.type) {
    case 'newSession':
      return { kind: 'newSession' }
    case 'waiting':
      return { kind: 'waiting' }
    case 'session': {
      const match = /^remoteharness:\/\/session\/([^/?#]+)/.exec(
        typeof action.url === 'string' ? action.url : '',
      )
      const sessionId = match?.[1] ? decodeURIComponent(match[1]) : ''
      return sessionId ? { kind: 'session', sessionId } : null
    }
    default:
      return null
  }
}
