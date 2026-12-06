import { type PermissionRequestInfo, type Session, toolLine, toolTarget } from '@remote-harness/protocol'

/**
 * The notification context (#662): what the iOS Notification Service Extension reads to name the
 * session and the tool on a push whose payload holds only identifiers. Kept in the App Group, per
 * paired computer: the titles of its most recent sessions and, for its pending tool permissions,
 * the tool with its short target from the protocol's fixed table. Never prompts, commands, inputs
 * or paths. The extension (`modules/notification-context/extension`) reads this exact shape.
 */
export type ComputerContext = {
  /** Session id → title. */
  sessions: Record<string, string>
  /** Request id → "Bash · pnpm test". */
  requests: Record<string, string>
}

export type NotificationContext = { v: 1; computers: Record<string, ComputerContext> }

/** Sessions kept per computer, most recently updated first. */
export const CONTEXT_SESSION_LIMIT = 100
/** Pending tool permissions kept per computer, oldest first. */
export const CONTEXT_REQUEST_LIMIT = 20
/** Longest session title kept. */
export const CONTEXT_TITLE_MAX = 80

export const EMPTY_CONTEXT: NotificationContext = { v: 1, computers: {} }

/** A title on one line, cut to CONTEXT_TITLE_MAX; empty when there is nothing to show. */
function oneLine(text: string): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  return clean.length > CONTEXT_TITLE_MAX ? `${clean.slice(0, CONTEXT_TITLE_MAX - 1)}…` : clean
}

const time = (iso: string) => {
  const parsed = Date.parse(iso)
  return Number.isNaN(parsed) ? 0 : parsed
}

/** One computer's part, from its session list and its pending requests. */
export function computerContext(
  sessions: readonly Pick<Session, 'id' | 'title' | 'updatedAt'>[],
  pending: readonly Pick<
    PermissionRequestInfo,
    'requestId' | 'tool' | 'input' | 'interaction' | 'createdAt'
  >[],
): ComputerContext {
  const titled = sessions
    .map((session) => ({ id: session.id, title: oneLine(session.title), at: time(session.updatedAt) }))
    .filter((session) => session.title !== '')
    .sort((a, b) => b.at - a.at)
    .slice(0, CONTEXT_SESSION_LIMIT)
  // Questions and plans have no tool line: their push already says what waits.
  const requests = pending
    .filter((request) => !request.interaction)
    .sort((a, b) => time(a.createdAt) - time(b.createdAt))
    .slice(0, CONTEXT_REQUEST_LIMIT)
  return {
    sessions: Object.fromEntries(titled.map((session) => [session.id, session.title])),
    requests: Object.fromEntries(
      requests.map((request) => [
        request.requestId,
        toolLine(request.tool, toolTarget(request.tool, request.input)),
      ]),
    ),
  }
}

/** Replaces one computer's part and drops the parts of computers no longer paired. */
export function mergeContext(
  current: NotificationContext,
  daemonId: string,
  part: ComputerContext,
  paired: readonly string[],
): NotificationContext {
  const keep = new Set(paired)
  const computers = Object.fromEntries(
    Object.entries(current.computers).filter(([id]) => id !== daemonId && keep.has(id)),
  )
  if (keep.has(daemonId)) computers[daemonId] = part
  return { v: 1, computers }
}

/** Only the computers still paired (after one was forgotten). */
export function pruneContext(current: NotificationContext, paired: readonly string[]): NotificationContext {
  const keep = new Set(paired)
  return {
    v: 1,
    computers: Object.fromEntries(Object.entries(current.computers).filter(([id]) => keep.has(id))),
  }
}

const isStringRecord = (value: unknown): value is Record<string, string> =>
  !!value &&
  typeof value === 'object' &&
  !Array.isArray(value) &&
  Object.values(value).every((item) => typeof item === 'string')

/** The stored context, or an empty one when absent or unreadable. */
export function parseContext(raw: string | null): NotificationContext {
  if (!raw) return EMPTY_CONTEXT
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return EMPTY_CONTEXT
    const { v, computers } = parsed as { v?: unknown; computers?: unknown }
    if (v !== 1 || !computers || typeof computers !== 'object') return EMPTY_CONTEXT
    const valid = Object.entries(computers as Record<string, unknown>).flatMap(([id, part]) => {
      const { sessions, requests } = (part ?? {}) as { sessions?: unknown; requests?: unknown }
      return isStringRecord(sessions) && isStringRecord(requests)
        ? [[id, { sessions, requests }] as const]
        : []
    })
    return { v: 1, computers: Object.fromEntries(valid) }
  } catch {
    return EMPTY_CONTEXT
  }
}
