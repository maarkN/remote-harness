import { existsSync, readFileSync } from 'node:fs'
import {
  type DevicePlatform,
  LIVE_ACTIVITY_NAME,
  type LiveDataMessage,
  type LiveStatusProps,
  liveNotificationText,
  type PushRelay,
} from '@remote-harness/protocol'
import type { Logger } from '../../core/logger.ts'

export type PushMessage = {
  title: string
  body: string
  /** Only identifiers: never prompts, commands or paths. */
  data: Record<string, string>
  category?: string
  /** Send as an Android data message (`buildAndroidData`): only to builds registered with `turnActions`. */
  androidData?: boolean
  /** Data only, nothing shown (`buildSilent`): title and body are ignored. */
  silent?: boolean
  /** Silent pushes: an offline phone gets only the latest one with this key (Android). */
  collapseKey?: string
  /** iOS: the notifications of one session group under this thread (the session id). */
  threadId?: string
  /** iOS: the app's Notification Service Extension may rewrite it from the phone's own data. */
  mutable?: boolean
  /** iOS interruption level; absent = the default (`active`). */
  interruptionLevel?: InterruptionLevel
}

/** How an iOS notification may interrupt: `time-sensitive` breaks through a Focus, `passive` stays quiet. */
export type InterruptionLevel = 'passive' | 'active' | 'time-sensitive'

/** The `aps` dictionary of a visible push (firebase-admin turns `threadId` / `mutableContent` into kebab case). */
function visibleAps(message: PushMessage) {
  return {
    sound: 'default',
    ...(message.category ? { category: message.category } : {}),
    ...(message.threadId ? { threadId: message.threadId } : {}),
    ...(message.mutable ? { mutableContent: true } : {}),
    ...(message.interruptionLevel ? { 'interruption-level': message.interruptionLevel } : {}),
  }
}

/** The FCM message of a push for these tokens, in the form the push asks for. */
export function buildPush(tokens: readonly string[], message: PushMessage) {
  if (message.silent) return buildSilent(tokens, message)
  return message.androidData ? buildAndroidData(tokens, message) : buildMulticast(tokens, message)
}

/**
 * A push the phone handles without showing anything: only `data`. iOS gets a background push
 * (`content-available`, low priority, as Apple requires for it), Android a normal-priority data message.
 */
export function buildSilent(tokens: readonly string[], message: PushMessage) {
  return {
    tokens: [...tokens],
    data: message.data,
    apns: {
      headers: { 'apns-push-type': 'background', 'apns-priority': '5' },
      payload: { aps: { contentAvailable: true } },
    },
    android: {
      priority: 'normal' as const,
      ...(message.collapseKey ? { collapseKey: message.collapseKey } : {}),
    },
  }
}

/** Android data message of a turn push: the app draws it with the category's actions. */
export const TURN_DATA_EVENT = 'turn'

/** One live status update for one phone (Live Activity on iOS, tagged notification on Android). */
export type LiveMessage = {
  sessionId: string
  platform: DevicePlatform
  fcmToken: string
  /** iOS Live Activity push token. */
  activityToken?: string
  /** Relay grant (it seals the FCM and activity tokens) for daemons without a service account. */
  relay?: PushRelay
  /** Android: the app draws the notification from a data message (with Allow / Deny). */
  androidDataMessages?: boolean
  props: LiveStatusProps
  /**
   * `end` closes the activity (iOS) / leaves a dismissable notification (Android). `start` (iOS
   * only) starts a Live Activity with the push-to-start token in `activityToken`.
   */
  event: 'update' | 'end' | 'start'
  /** `start`: the deep link the new activity opens (its static attributes). */
  url?: string
  /**
   * `start`: the alert iOS shows as the activity appears. `update`: the change needs the user (waiting
   * or done), so iOS lights the screen and plays the default sound with it.
   */
  alert?: { title: string; body: string }
  /** Epoch ms of this update. */
  at: number
  /** Epoch ms when iOS removes an ended activity; absent = right away. */
  dismissAt?: number
  /** Epoch ms after which iOS shows the activity as stale. */
  staleAt?: number
}

/** A registered phone: its FCM token and, when the app has one, its push relay grant. */
export type PushTarget = { token: string; relay?: PushRelay }

export interface PushSender {
  /** Sends to every phone and returns the tokens FCM reported as invalid. */
  send(targets: readonly PushTarget[], message: PushMessage): Promise<{ invalidTokens: string[] }>
  /** Sends a live status update; `invalid` when FCM says the token is gone. */
  sendLive(message: LiveMessage): Promise<{ invalid: boolean }>
}

/** Android notification channel created by the app at startup (high importance). */
export const ANDROID_CHANNEL_ID = 'claude-remote'
/** Low-importance channel of the live status notifications (no sound, no heads-up). */
export const ANDROID_LIVE_CHANNEL_ID = 'live-status'

const seconds = (ms: number) => Math.floor(ms / 1000)

/** ActivityKit attributes type of `expo-widgets` (its Swift `LiveActivityAttributes`, holding `url`). */
export const LIVE_ACTIVITY_ATTRIBUTES = 'LiveActivityAttributes'

/** Working updates can wait; a state the user may act on (waiting, done, closed, end) cannot. */
function urgent(message: LiveMessage): boolean {
  return !(message.props.state === 'working' && message.event === 'update')
}

/**
 * FCM message for a live status. iOS: an ActivityKit push through `apns.liveActivityToken`, whose
 * `content-state` is what `expo-widgets` expects (`name` + props as a JSON string). Android: a data
 * message the app draws (`data.live`) when the registration asked for it, otherwise a notification
 * with a per-session tag; either way each update replaces the previous one.
 */
export function buildLiveMessage(message: LiveMessage) {
  const { props } = message
  const data = { sessionId: message.sessionId, event: 'live' }
  if (message.platform === 'android' && message.androidDataMessages) {
    const live: LiveDataMessage = { event: message.event === 'end' ? 'end' : 'update', props }
    return {
      token: message.fcmToken,
      data: { ...data, live: JSON.stringify(live) },
      android: {
        priority: urgent(message) ? ('high' as const) : ('normal' as const),
        // An offline phone gets only the latest update of each session.
        collapseKey: `live-${message.sessionId}`,
      },
    }
  }
  if (message.platform === 'ios') {
    return {
      token: message.fcmToken,
      data,
      apns: {
        ...(message.activityToken ? { liveActivityToken: message.activityToken } : {}),
        headers: { 'apns-priority': urgent(message) ? '10' : '5' },
        payload: {
          aps: {
            timestamp: seconds(message.at),
            event: message.event,
            'content-state': { name: LIVE_ACTIVITY_NAME, props: JSON.stringify(props) },
            ...(message.staleAt !== undefined ? { 'stale-date': seconds(message.staleAt) } : {}),
            ...(message.event === 'end'
              ? { 'dismissal-date': seconds(message.dismissAt ?? message.at) }
              : {}),
            ...(message.event === 'update' && message.alert
              ? { alert: message.alert, sound: 'default' }
              : {}),
            ...(message.event === 'start'
              ? {
                  'attributes-type': LIVE_ACTIVITY_ATTRIBUTES,
                  attributes: { url: message.url ?? null },
                  ...(message.alert ? { alert: message.alert } : {}),
                  // iOS 18+: issue the activity's update token now (and wake the app to read it).
                  'input-push-token': 1,
                }
              : {}),
          },
        },
      },
    }
  }
  // Android has no activity: the body carries the state line and the glyph row.
  const { title, body } = liveNotificationText(props)
  return {
    token: message.fcmToken,
    data,
    android: {
      priority: 'normal' as const,
      notification: {
        tag: `live-${message.sessionId}`,
        channelId: ANDROID_LIVE_CHANNEL_ID,
        title,
        body,
        // A finished turn can be swiped away while it waits for the next one.
        sticky: message.event === 'update' && props.state !== 'done',
        notificationPriority: 'PRIORITY_LOW' as const,
        defaultSound: false,
      },
    },
  }
}

/**
 * FCM multicast payload. Both platform blocks go in every message: FCM applies `apns` to iPhones
 * and `android` to Android phones. Only the title, body and identifiers travel (no session content);
 * a mutable push is rewritten on the iPhone from what the phone already knows (#662).
 */
export function buildMulticast(tokens: readonly string[], message: PushMessage) {
  return {
    tokens: [...tokens],
    notification: { title: message.title, body: message.body },
    data: message.data,
    apns: { payload: { aps: visibleAps(message) } },
    android: {
      priority: 'high' as const,
      notification: { channelId: ANDROID_CHANNEL_ID, sound: 'default' },
    },
  }
}

/**
 * The data-only form of a push for Android builds that draw turn pushes themselves: title, body and
 * category move into `data` (`push` = `turn`), with no `notification` block for the system to draw.
 */
export function buildAndroidData(tokens: readonly string[], message: PushMessage) {
  return {
    tokens: [...tokens],
    data: {
      ...message.data,
      push: TURN_DATA_EVENT,
      title: message.title,
      body: message.body,
      ...(message.category ? { category: message.category } : {}),
    },
    android: { priority: 'high' as const },
  }
}

const INVALID = new Set([
  'messaging/registration-token-not-registered',
  'messaging/invalid-registration-token',
])

/** firebase-admin is loaded lazily and only when a service account file exists. */
export async function createFirebaseSender(
  serviceAccountPath: string,
  logger: Logger,
): Promise<PushSender | null> {
  if (!existsSync(serviceAccountPath)) {
    logger.info(
      { path: serviceAccountPath },
      'Firebase service account not found: pushes go through the push relay of the app builds that have one',
    )
    return null
  }
  const { cert, initializeApp } = await import('firebase-admin/app')
  const { getMessaging } = await import('firebase-admin/messaging')
  const app = initializeApp(
    { credential: cert(JSON.parse(readFileSync(serviceAccountPath, 'utf8'))) },
    'claude-remote',
  )
  const messaging = getMessaging(app)
  return {
    async send(targets, message) {
      const tokens = targets.map((t) => t.token)
      if (tokens.length === 0) return { invalidTokens: [] }
      const response = await messaging.sendEachForMulticast(buildPush(tokens, message))
      const invalidTokens = response.responses.flatMap((r, i) =>
        !r.success && r.error && INVALID.has(r.error.code) ? [tokens[i]!] : [],
      )
      return { invalidTokens }
    },
    async sendLive(message) {
      try {
        await messaging.send(buildLiveMessage(message))
        return { invalid: false }
      } catch (error) {
        const code = (error as { code?: string }).code
        if (code && INVALID.has(code)) return { invalid: true }
        throw error
      }
    },
  }
}
