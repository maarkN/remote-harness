import type {
  LivePalette,
  LiveState,
  LiveStatusProps,
  MuteState,
  Session,
  SessionState,
} from '@remote-harness/protocol'
import { liveTurnDuration } from '@remote-harness/protocol'
import type { TFunction } from '../../core/i18n/create'
import { type Palette, THEMES } from '../../core/theme/palettes'
import { FAMILY_THEMES, type ThemeFamily } from '../../core/theme/resolve'
import { themeVariant } from '../../core/theme/variants'

/**
 * A finished turn stays on the lock screen this long, as "done" (same window as the daemon); a new
 * turn in that window reuses its activity.
 */
export const DONE_DISMISS_MS = 15 * 60_000

export function liveStateFor(state: SessionState): LiveState {
  switch (state) {
    case 'running':
      return 'working'
    case 'waiting':
      return 'waiting'
    case 'idle':
      return 'done'
    case 'ended':
      return 'closed'
  }
}

export function isMutedSession(session: Pick<Session, 'id' | 'profileId'>, muted: MuteState): boolean {
  return muted.sessions.includes(session.id) || muted.profiles.includes(session.profileId)
}

/**
 * Sessions whose live status should start now: they turned `running` since `previous` (unknown
 * sessions count as not running), are not muted, and the setting is on. With a daemon that keeps
 * follows (`followed` given), only the sessions this phone follows (#663).
 */
export function sessionsToStart(
  previous: Readonly<Record<string, Pick<Session, 'state'>>>,
  current: Readonly<Record<string, Session>>,
  { enabled, muted, followed }: { enabled: boolean; muted: MuteState; followed?: ReadonlySet<string> },
): string[] {
  if (!enabled) return []
  return Object.values(current)
    .filter((s) => s.state === 'running' && previous[s.id]?.state !== 'running' && !isMutedSession(s, muted))
    .filter((s) => !followed || followed.has(s.id))
    .map((s) => s.id)
}

/**
 * The session folder with the user's home shortened to `~`. The app does not know the computer's
 * home, so it recognizes the usual ones (macOS `/Users/<name>`, Linux and WSL `/home/<name>`).
 */
export function shortenHome(path: string): string {
  return path.replace(/^\/(?:Users|home)\/[^/]+(?=\/|$)/, '~')
}

/**
 * The theme colors the live status is drawn with (sent on register and in the app's own props). The
 * working color is drawn as text (the timer, the state pill), so it takes the theme's text-safe accent.
 */
export function livePalette(theme: Palette): LivePalette {
  const { background, text, textMuted, accentText, success, warning } = theme.colors
  return { background, text, textMuted, accent: accentText, success, warning }
}

/** The live status colors for each system appearance (`palette` dark, `paletteLight` light). */
export type LivePalettes = { palette: LivePalette; paletteLight: LivePalette }

/** The theme the app draws with: the family and the system's contrast setting. */
export type ThemeChoice = { family: ThemeFamily; highContrast: boolean }

/**
 * The colors of the live status per system appearance (#663): the family's two halves (#667), so a
 * Catppuccin user's Lock Screen card is Mocha in dark mode and Latte in light mode.
 */
export function livePalettes({ family, highContrast }: ThemeChoice): LivePalettes {
  const half = (name: keyof (typeof FAMILY_THEMES)[ThemeFamily]) =>
    livePalette(themeVariant(THEMES[FAMILY_THEMES[family][name]], highContrast, false))
  return { palette: half('dark'), paletteLight: half('light') }
}

/** What the app knows about a live status besides the session itself. */
export type LocalLiveInfo = {
  /** Profile name. */
  title: string
  /** Daemon computer name, empty when the daemon does not send it. */
  host: string
  startedAt: number
  changedAt: number
  endedAt: number | null
  /** App theme colors when the status started (dark appearance). */
  palette?: LivePalette
  /** The same for the light appearance. */
  paletteLight?: LivePalette
}

/** Tasks a session runs in parallel: its running subagents and its background tasks. */
export function taskCounts(session: Partial<Pick<Session, 'backgroundTasks' | 'subagents'>>): {
  subagents: number
  background: number
} {
  return {
    subagents: (session.subagents ?? []).filter((s) => s.state === 'running').length,
    background: session.backgroundTasks ?? 0,
  }
}

/** The translated counts of tasks in parallel, as the daemon writes them: "2 subagents · 1 background task". */
export function tasksLine(counts: { subagents: number; background: number }, t: TFunction): string {
  return [
    counts.subagents > 0 ? t('liveStatus.subagents', { count: counts.subagents }) : '',
    counts.background > 0 ? t('liveStatus.background', { count: counts.background }) : '',
  ]
    .filter(Boolean)
    .join(' · ')
}

/** Props for an update made by the app itself (no steps: only the daemon follows the transcript). */
export function localLiveProps(
  session: Pick<Session, 'id' | 'state' | 'title' | 'cwd'> &
    Partial<Pick<Session, 'agent' | 'backgroundTasks' | 'subagents'>>,
  info: LocalLiveInfo,
  t: TFunction,
  now: number = Date.now(),
): LiveStatusProps {
  const state = liveStateFor(session.state)
  return {
    title: info.title,
    state,
    status: t(`liveStatus.states.${state}`),
    step: '',
    tools: '',
    startedAt: info.startedAt,
    host: info.host,
    session: session.title,
    path: shortenHome(session.cwd),
    recent: [],
    ago: t('liveStatus.ago'),
    changedAt: info.changedAt,
    endedAt: info.endedAt,
    glyphs: [],
    // No steps of its own: the Dynamic Island shows the full mark until the daemon's updates (#667).
    steps: 0,
    pending: null,
    hint: '',
    tasks: tasksLine(taskCounts(session), t),
    current: '',
    progress: null,
    // Done: how long the turn took, in words ("Finished after 4 min").
    activity:
      state === 'done'
        ? t('liveStatus.finishedAfter', {
            duration: liveTurnDuration((info.endedAt ?? now) - info.startedAt),
          })
        : '',
    task: '',
    notifiedAt: now,
    link: `remoteharness://session/${session.id}`,
    labels: {
      working: t('liveStatus.labels.working'),
      waiting: t('liveStatus.labels.waiting'),
      total: t('liveStatus.labels.total'),
      notified: t('liveStatus.labels.notified'),
      finished: t('liveStatus.labels.finished'),
      open: t('liveStatus.labels.open'),
    },
    ...(info.palette ? { palette: info.palette } : {}),
    ...(info.paletteLight ? { paletteLight: info.paletteLight } : {}),
    summary: '',
    // The card shows the agent's badge; older daemons send no agent, which means Claude Code.
    agent: session.agent ?? 'claude',
  }
}

/** Which Live Activity belongs to a session, persisted so restarts never lose track of it. */
export type ActivityRecord = {
  activityId: string
  /** When the turn finished (the done window starts), epoch milliseconds; null while working. */
  doneAt: number | null
}
export type ActivityMap = Record<string, ActivityRecord>

export type Reconciled = {
  /** Session id → activity id to keep tracking (and register again). */
  adopt: Record<string, string>
  /** Activities of the app to end now: unknown ones and those of sessions no longer live. */
  end: string[]
  /** The record to persist: only adopted activities. */
  map: ActivityMap
}

/** The session a Live Activity's deep link opens (`remoteharness://session/<id>`), or `null`. */
export function sessionIdFromActivityUrl(url: string | null | undefined): string | null {
  const match = /^(?:claude-remote|remoteharness):\/\/session\/([^/?#]+)/.exec(url ?? '')
  return match?.[1] ? decodeURIComponent(match[1]) : null
}

/** An activity's update token, as iOS hands it to the app (also with the app in the background). */
export type ActivityToken = { activityId: string; pushToken: string; url?: string | null }

/** Identifies one token of one activity, so each is registered once. */
export function activityTokenKey(token: ActivityToken): string {
  return `${token.activityId}|${token.pushToken}`
}

/**
 * The session to register from the background for an activity's update token, or `null`: with the
 * app in front its own screens register their activities, the deep link must name a session (an
 * activity the daemon started by push for a followed session has one), and each token goes once.
 */
export function backgroundRegistration(
  token: ActivityToken,
  state: { appActive: boolean; sent: ReadonlySet<string> },
): string | null {
  if (state.appActive || !token.pushToken || state.sent.has(activityTokenKey(token))) return null
  return sessionIdFromActivityUrl(token.url)
}

/** Activities no record names: their deep links, and the sessions this phone follows. */
export type FollowedOrphans = {
  /** Activity id → the deep link it was started with (`null` when unknown). */
  urls: Readonly<Record<string, string | null>>
  followed: ReadonlySet<string>
}

/**
 * Matches the activities iOS still has (`alive`) with the saved record. An activity is adopted when
 * its session exists and is running or waiting, or is idle inside the done window (from `doneAt`,
 * else the session's last change). An activity no record names is adopted when its deep link names
 * a followed session that is running or waiting and has none yet (the daemon started it by push).
 * Every other alive activity is ended: one live status per session, or with `shared` (a daemon that
 * keeps one activity per computer, #663) several sessions may keep the same activity.
 */
export function reconcileActivities(
  map: Readonly<ActivityMap>,
  alive: readonly string[],
  sessions: Readonly<Record<string, Pick<Session, 'state' | 'updatedAt'>>>,
  now: number,
  orphans?: FollowedOrphans,
  { shared = false }: { shared?: boolean } = {},
): Reconciled {
  const aliveIds = new Set(alive)
  const adopt: Record<string, string> = {}
  const kept: ActivityMap = {}
  const claimed = new Set<string>()
  for (const [sessionId, record] of Object.entries(map)) {
    if (!aliveIds.has(record.activityId) || (!shared && claimed.has(record.activityId))) continue
    const session = sessions[sessionId]
    if (!session) continue
    const live = session.state === 'running' || session.state === 'waiting'
    const doneAt = record.doneAt ?? Date.parse(session.updatedAt)
    const inWindow = session.state === 'idle' && Number.isFinite(doneAt) && now - doneAt < DONE_DISMISS_MS
    if (!live && !inWindow) continue
    adopt[sessionId] = record.activityId
    kept[sessionId] = live ? { activityId: record.activityId, doneAt: null } : { ...record, doneAt }
    claimed.add(record.activityId)
  }
  for (const activityId of alive) {
    if (!orphans || claimed.has(activityId)) continue
    const sessionId = sessionIdFromActivityUrl(orphans.urls[activityId])
    const state = sessionId ? sessions[sessionId]?.state : undefined
    if (!sessionId || !orphans.followed.has(sessionId) || adopt[sessionId]) continue
    if (state !== 'running' && state !== 'waiting') continue
    adopt[sessionId] = activityId
    kept[sessionId] = { activityId, doneAt: null }
    claimed.add(activityId)
  }
  return { adopt, end: alive.filter((id) => !claimed.has(id)), map: kept }
}

/** The saved record, whatever was stored (unreadable → empty, malformed entries dropped). */
export function parseActivityMap(raw: string | null): ActivityMap {
  if (!raw) return {}
  try {
    const value: unknown = JSON.parse(raw)
    if (!value || typeof value !== 'object') return {}
    const map: ActivityMap = {}
    for (const [sessionId, record] of Object.entries(value as Record<string, unknown>)) {
      const r = record as Partial<ActivityRecord> | null
      if (r && typeof r.activityId === 'string' && (typeof r.doneAt === 'number' || r.doneAt === null)) {
        map[sessionId] = { activityId: r.activityId, doneAt: r.doneAt }
      }
    }
    return map
  } catch {
    return {}
  }
}

/**
 * Marker of a button target iOS performs only on an unlocked device (Face ID, Touch ID or the
 * passcode first; see the expo-widgets patch). Allow always carries it.
 */
export const UNLOCK_TARGET_PREFIX = 'auth:'

/**
 * The decision behind a Live Activity button target (`auth:allow:<requestId>` / `deny:<requestId>`),
 * or `null` for any other interaction. An Allow without the unlock marker is refused: it could have
 * run on a locked phone.
 */
export function liveAction(target: string): { requestId: string; decision: 'allow' | 'deny' } | null {
  const unlocked = target.startsWith(UNLOCK_TARGET_PREFIX)
  const match = /^(allow|deny):(.+)$/.exec(unlocked ? target.slice(UNLOCK_TARGET_PREFIX.length) : target)
  if (!match?.[1] || !match[2]) return null
  if (match[1] === 'allow' && !unlocked) return null
  return { requestId: match[2], decision: match[1] === 'allow' ? 'allow' : 'deny' }
}

/** Button targets the widget emits for a pending permission; Allow asks for the unlock. */
export function liveActionTarget(decision: 'allow' | 'deny', requestId: string): string {
  return decision === 'allow' ? `${UNLOCK_TARGET_PREFIX}allow:${requestId}` : `deny:${requestId}`
}
