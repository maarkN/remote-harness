import type { DevicePlatform, LivePalette, PushRelay } from '@remote-harness/protocol'
import type { Messages } from '../../core/i18n/index.ts'
import type { Logger } from '../../core/logger.ts'
import type { PushSender } from '../push/sender.ts'
import {
  DONE_DISMISS_MS,
  focusOf,
  initialLiveStatus,
  isFinal,
  type LiveEvent,
  type LiveSessionInfo,
  type LiveStatus,
  liveProps,
  needsAttention,
  planSend,
  reduceLiveStatus,
  STALE_AFTER_MS,
  summaryLine,
  type TaskCounts,
} from './status.ts'

export type LiveRegistration = {
  sessionId: string
  platform: DevicePlatform
  fcmToken: string
  activityToken?: string
  relay?: PushRelay
  /** App theme colors, echoed in every update so remote updates never reset the widget colors. */
  palette?: LivePalette
  /** The colors for the light system appearance (`palette` is the dark one), echoed the same way. */
  paletteLight?: LivePalette
  /** Android: the app draws the notification from data messages. */
  androidDataMessages?: boolean
  /** The phone opted in to see the in-progress todo item on the lock screen. */
  showTask?: boolean
  /**
   * iOS: a Live Activity started by push whose own token the app has not sent yet. The status is
   * kept up to date, but nothing is sent until the app registers the activity (which replaces this).
   */
  awaitingActivity?: boolean
}

/** Starting a followed session's Live Activity by push (iOS 17.2+). */
export type PushStart = {
  /** The phone's push-to-start token and the relay grant that seals it. */
  startToken: string
  startRelay?: PushRelay
  url: string
  alert: { title: string; body: string }
}

type Entry = LiveRegistration & {
  status: LiveStatus
  /** Last status sent, and when. */
  sent: LiveStatus | null
  lastSentAt: number | null
  timer: NodeJS.Timeout | null
  /** Ends a finished turn's activity once its window passes, unless a new turn comes first. */
  endTimer: NodeJS.Timeout | null
  unfollow: (() => void) | null
}

export type LiveStatusOptions = {
  messages: Messages['live']
  /** Profile of a session (for mute), null when unknown. */
  profileOf: (sessionId: string) => string | null
  /** Names and folder shown with the status. */
  info: (sessionId: string, profileId: string | null) => LiveSessionInfo
  isMuted: (profileId: string | null, sessionId: string) => boolean
  /** Starts following the session's transcript; resolves with the function that stops it. */
  follow: (sessionId: string, onEvent: (event: LiveEvent) => void) => Promise<() => void>
  /** Tasks the session runs in parallel right now (the count shown from the first update). */
  tasksOf?: (sessionId: string) => TaskCounts
  /** True when a connected app is in the foreground: it shows the change itself, nothing alerts. */
  hasForegroundClient?: () => boolean
  now?: () => number
}

/**
 * The Live Activity an entry is drawn in (#663): the iOS registrations of one phone that share an
 * activity token are one activity. `null` = the entry is alone (Android, an activity started by push
 * whose own token has not arrived yet).
 */
function activityKey(entry: LiveRegistration): string | null {
  return entry.platform === 'ios' && entry.activityToken && !entry.awaitingActivity
    ? `${entry.fcmToken}|${entry.activityToken}`
    : null
}

/**
 * Keeps the live status of registered sessions up to date through FCM. One registration per
 * session, in memory. A finished turn is an update ("done") that stays registered for
 * DONE_DISMISS_MS, so the next turn updates the same activity; only then, or when the session
 * closes or is muted, the activity ends. On iOS, sessions registered with the same activity token
 * share that activity (one per computer, #663): each keeps its own status, and every update shows the
 * one that needs the user first, with the others counted in `summary`; the activity ends with the last.
 */
export class LiveStatusService {
  private readonly entries = new Map<string, Entry>()
  private readonly now: () => number

  constructor(
    private readonly sender: PushSender | null,
    private readonly logger: Logger,
    private readonly options: LiveStatusOptions,
  ) {
    this.now = options.now ?? Date.now
  }

  has(sessionId: string): boolean {
    return this.entries.has(sessionId)
  }

  /**
   * True when the iPhone with this FCM token shows the session in a Live Activity this service
   * updates with the activity's own token: that phone gets the session's changes from the activity
   * (with an alert when they need the user), so it needs no plain push for them.
   */
  shows(sessionId: string, fcmToken: string): boolean {
    const entry = this.entries.get(sessionId)
    return (
      entry?.platform === 'ios' &&
      entry.fcmToken === fcmToken &&
      Boolean(entry.activityToken) &&
      !entry.awaitingActivity
    )
  }

  /**
   * A Live Activity this service updates on the phone with this FCM token: its token and the relay
   * grant that seals it. A followed session of this computer joins it instead of starting another.
   */
  activityOn(fcmToken: string): { activityToken: string; relay?: PushRelay } | null {
    for (const entry of this.entries.values()) {
      if (activityKey(entry) === null || entry.fcmToken !== fcmToken || !entry.activityToken) continue
      return { activityToken: entry.activityToken, ...(entry.relay ? { relay: entry.relay } : {}) }
    }
    return null
  }

  /** The entries drawn in the same activity as this one (itself included while registered). */
  private members(entry: LiveRegistration): Entry[] {
    const key = activityKey(entry)
    if (key === null) return this.entries.get(entry.sessionId) === entry ? [entry as Entry] : []
    return [...this.entries.values()].filter((other) => activityKey(other) === key)
  }

  /** Registers (or replaces) the live status of a session and sends its current state. */
  async register(registration: LiveRegistration): Promise<void> {
    const previous = this.entries.get(registration.sessionId)
    if (previous?.timer) clearTimeout(previous.timer)
    // The activity of a turn in progress (or of a finished turn in its window) keeps what is known.
    const kept = previous && !isFinal(previous.status) ? previous.status : null
    const status = kept ?? initialLiveStatus(this.now())
    // A new token for the same activity (iOS rotated it, or the app started a new one): the sessions
    // that shared the old token move with it.
    const oldToken = previous?.activityToken
    if (
      previous &&
      oldToken &&
      registration.activityToken &&
      registration.activityToken !== oldToken &&
      registration.fcmToken === previous.fcmToken
    ) {
      for (const other of this.entries.values()) {
        if (other === previous || other.fcmToken !== previous.fcmToken || other.activityToken !== oldToken)
          continue
        other.activityToken = registration.activityToken
        if (registration.relay) other.relay = registration.relay
      }
    }
    const entry: Entry = {
      // A registration without colors or the task choice (the app in the background) keeps them.
      ...(previous?.palette ? { palette: previous.palette } : {}),
      ...(previous?.paletteLight ? { paletteLight: previous.paletteLight } : {}),
      ...(previous?.showTask !== undefined ? { showTask: previous.showTask } : {}),
      ...registration,
      status: { ...status, tasks: this.options.tasksOf?.(registration.sessionId) ?? status.tasks },
      sent: null,
      lastSentAt: null,
      timer: null,
      endTimer: kept?.state === 'done' ? (previous?.endTimer ?? null) : null,
      unfollow: previous?.unfollow ?? null,
    }
    if (previous?.endTimer && !entry.endTimer) clearTimeout(previous.endTimer)
    this.entries.set(registration.sessionId, entry)
    if (!entry.unfollow) {
      entry.unfollow = await this.options
        .follow(registration.sessionId, (event) => this.handle(registration.sessionId, event))
        .catch((error: unknown) => {
          this.logger.warn(
            { err: error, sessionId: registration.sessionId },
            'live status: transcript not followed',
          )
          return null
        })
      // Unregistered while the transcript was being opened.
      if (this.entries.get(registration.sessionId) !== entry) entry.unfollow?.()
    }
    await this.flush(entry)
  }

  /**
   * Starts the Live Activity of a followed session with the phone's push-to-start token, and tracks
   * the turn until the app registers the new activity's token.
   */
  async startByPush(registration: LiveRegistration, start: PushStart): Promise<void> {
    await this.register({ ...registration, awaitingActivity: true })
    const entry = this.entries.get(registration.sessionId)
    if (!entry) return
    await this.send(entry, 'start', this.now(), start)
  }

  unregister(sessionId: string): void {
    const entry = this.entries.get(sessionId)
    if (!entry) return
    const others = this.members(entry).filter((other) => other !== entry)
    this.drop(entry)
    // The app keeps a shared activity for the others: it shows the next one.
    void this.showFocus(others)
  }

  /** Stops the live status of every session registered with one of these FCM tokens. */
  unregisterTokens(tokens: readonly string[]): void {
    for (const entry of [...this.entries.values()]) if (tokens.includes(entry.fcmToken)) this.drop(entry)
  }

  /** Applies an event to a registered session and sends it now or later (throttle). */
  handle(sessionId: string, event: LiveEvent): void {
    const entry = this.entries.get(sessionId)
    if (!entry) return
    entry.status = reduceLiveStatus(entry.status, event, this.now())
    const plan = planSend(entry.sent, entry.status, entry.lastSentAt, this.now())
    if (plan.when === 'now') {
      void this.flush(entry)
    } else if (plan.when === 'later' && !entry.timer) {
      entry.timer = setTimeout(() => void this.flush(entry), plan.delayMs)
      entry.timer.unref?.()
    }
  }

  dispose(): void {
    for (const entry of [...this.entries.values()]) this.drop(entry)
  }

  private drop(entry: Entry): void {
    if (entry.timer) clearTimeout(entry.timer)
    if (entry.endTimer) clearTimeout(entry.endTimer)
    entry.timer = null
    entry.endTimer = null
    entry.unfollow?.()
    entry.unfollow = null
    if (this.entries.get(entry.sessionId) === entry) this.entries.delete(entry.sessionId)
  }

  /** Starts the done window once; a new turn (any other state) cancels it. */
  private trackDoneWindow(entry: Entry): void {
    if (entry.status.state !== 'done') {
      if (entry.endTimer) clearTimeout(entry.endTimer)
      entry.endTimer = null
      return
    }
    if (entry.endTimer) return
    const { sessionId } = entry
    entry.endTimer = setTimeout(() => void this.endDone(sessionId), DONE_DISMISS_MS)
    entry.endTimer.unref?.()
  }

  /**
   * The done window passed without a new turn: the registration goes, and the activity ends, or
   * shows the next session when others share it.
   */
  private async endDone(sessionId: string): Promise<void> {
    const entry = this.entries.get(sessionId)
    if (entry?.status.state !== 'done') return
    entry.endTimer = null
    const others = this.members(entry).filter((other) => other !== entry)
    this.drop(entry)
    if (others.length > 0) return this.showFocus(others)
    await this.send(entry, 'end', this.now())
  }

  /** An update of a shared activity showing whichever of these members needs the user first. */
  private async showFocus(members: readonly Entry[]): Promise<void> {
    const focus = focusOf(members)
    if (focus) await this.send(focus, 'update', this.now(), undefined, false, members)
  }

  private async flush(entry: Entry): Promise<void> {
    if (entry.timer) clearTimeout(entry.timer)
    entry.timer = null
    if (this.entries.get(entry.sessionId) !== entry) return
    const profileId = this.options.profileOf(entry.sessionId)
    const muted = this.options.isMuted(profileId, entry.sessionId)
    const now = this.now()
    const final = muted || isFinal(entry.status)
    const previous = entry.sent
    const others = this.members(entry).filter((other) => other !== entry)
    entry.sent = entry.status
    entry.lastSentAt = now
    if (final) this.drop(entry)
    else this.trackDoneWindow(entry)
    const attention =
      !final &&
      entry.platform === 'ios' &&
      needsAttention(previous, entry.status) &&
      !this.options.hasForegroundClient?.()
    if (others.length === 0) {
      await this.send(entry, final ? 'end' : 'update', now, undefined, attention)
      return
    }
    // A shared activity shows the member that needs the user first; it ends only with the last one.
    const members = final ? others : [entry, ...others]
    const focus = focusOf(members) ?? entry
    // A step of a session the activity does not show changes nothing on it.
    if (!final && focus !== entry && previous?.state === entry.status.state) return
    await this.send(focus, 'update', now, undefined, attention && focus === entry, members)
  }

  /**
   * One push to the registration; `end` dismisses at once (muted, closed or the done window over),
   * `start` starts the activity by push. An entry awaiting its activity gets nothing else.
   */
  private async send(
    entry: Entry,
    event: 'update' | 'end' | 'start',
    now: number,
    start?: PushStart,
    alert = false,
    /** The entries sharing the activity (this one included), for the summary of the others. */
    members: readonly Entry[] = [entry],
  ): Promise<void> {
    if (!this.sender) return
    if (entry.awaitingActivity && !start) return
    const profileId = this.options.profileOf(entry.sessionId)
    const activityToken = start ? start.startToken : entry.activityToken
    const relay = start ? start.startRelay : entry.relay
    const info = this.options.info(entry.sessionId, profileId)
    const others = members.filter((member) => member !== entry).map((member) => member.status.state)
    const props = {
      ...liveProps(entry.status, info, this.options.messages, {
        showTask: entry.showTask ?? false,
        notifiedAt: now,
        summary: summaryLine(others, this.options.messages),
      }),
      ...(entry.palette ? { palette: entry.palette } : {}),
      ...(entry.paletteLight ? { paletteLight: entry.paletteLight } : {}),
    }
    try {
      const { invalid } = await this.sender.sendLive({
        sessionId: entry.sessionId,
        platform: entry.platform,
        fcmToken: entry.fcmToken,
        ...(activityToken ? { activityToken } : {}),
        ...(relay ? { relay } : {}),
        ...(start ? { url: start.url, alert: start.alert } : {}),
        // Instead of the plain push this iPhone no longer gets for the change (#662).
        ...(alert && !start ? { alert: { title: info.session || info.title, body: props.status } } : {}),
        ...(entry.androidDataMessages ? { androidDataMessages: true } : {}),
        props,
        event,
        at: now,
        staleAt: now + STALE_AFTER_MS,
        ...(event === 'end' ? { dismissAt: now } : {}),
      })
      if (invalid) this.drop(entry)
    } catch (error) {
      this.logger.warn({ err: error, sessionId: entry.sessionId }, 'live status push failed')
    }
  }
}
