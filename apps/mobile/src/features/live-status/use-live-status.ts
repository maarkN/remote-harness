import type { LiveStatusProps, Session, SessionState } from '@remote-harness/protocol'
import type { LiveActivity } from 'expo-widgets'
import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { AppState, Platform } from 'react-native'
import { useConnectionStore } from '@/core/connection'
import { DaemonRequestError } from '@/core/connection/daemon-client'
import type { TFunction } from '@/core/i18n/create'
import { devicePlatform } from '@/core/platform/platform'
import { currentThemeChoice } from '@/core/theme'
import { useMuteStore } from '../mute/store'
import { loadMessaging } from '../push/firebase'
import { relayFor } from '../push/push-relay'
import { useSessionsStore } from '../sessions/store'
import { loadActivityMap, saveActivityMap } from './activity-store'
import { followsLoaded, useLiveFollowStore } from './follow-store'
import {
  type ActivityMap,
  DONE_DISMISS_MS,
  isMutedSession,
  type LivePalettes,
  type LocalLiveInfo,
  livePalettes,
  localLiveProps,
  reconcileActivities,
  sessionsToStart,
} from './logic'
import { SessionActivity } from './SessionActivity'
import { useLiveStatusSettings } from './settings-store'

/** How long matching the activities waits for the follows (an activity started by push needs them). */
const FOLLOWS_WAIT_MS = 3_000

type Tracked = LocalLiveInfo & {
  /** iOS Live Activity; null on Android, where the daemon owns the notification. */
  instance: LiveActivity<LiveStatusProps> | null
  state: SessionState
  /**
   * The daemon accepted the registration and keeps the activity updated: local updates would wipe
   * what only it knows (the latest steps), so the app leaves the activity alone.
   */
  remote: boolean
  subscription: { remove(): void } | null
  /** Start of the done window (the turn finished), null while working. */
  doneAt: number | null
  /** Ends the activity when the done window passes while the app is in front. */
  endTimer: ReturnType<typeof setTimeout> | null
}

/** The deep link an activity was started with; builds without the `expo-widgets` patch have none. */
function activityUrl(instance: LiveActivity<LiveStatusProps>): string | null {
  try {
    return instance.getUrl()
  } catch {
    return null
  }
}

/** The activities iOS still has for this app (none on Android, or with Live Activities off). */
function aliveActivities(): LiveActivity<LiveStatusProps>[] {
  if (Platform.OS !== 'ios') return []
  try {
    return SessionActivity.getInstances()
  } catch {
    return []
  }
}

/**
 * The live status of working sessions: one per session, whatever restarts in between, and on iOS,
 * with a daemon that shares activities (`live.shared`), one Live Activity per computer that every
 * session of it joins (#663). Sessions that begin working while the app is open get one (only the
 * followed ones with a daemon that keeps follows; reusing the session's activity when it still
 * exists), registered with the daemon, which keeps it updated through FCM. On iOS the app also
 * updates it locally while it is in front and the daemon does not. The activity each session has is
 * saved, so after a restart, a reconnect or an over-the-air reload the app adopts it again and ends
 * any activity it cannot match. A finished turn keeps its activity ("done") for DONE_DISMISS_MS, so
 * the next turn updates it instead of adding another. The theme colors travel with the registration
 * and the local props, since the widget cannot read the app theme.
 */
export function useLiveStatus() {
  const client = useConnectionStore((s) => s.client)
  // The offline demo's sessions get no Live Activity or live status notification.
  const demo = useConnectionStore((s) => s.demo)
  const { t } = useTranslation()
  const tRef = useRef<TFunction>(t)
  tRef.current = t

  // Deny / Allow on the activity is answered from the entry file (push/background.ts).

  useEffect(() => {
    if (!client || demo) return
    const tracked = new Map<string, Tracked>()
    const platform = devicePlatform(Platform.OS)
    let disposed = false
    // Daemons older than the live status answer `unknown_type`: then keep only the local updates.
    let daemonSupportsLive = true
    // The daemon shows several sessions in one activity (one per computer, #663).
    const shared = Platform.OS === 'ios' && client.hello?.live?.shared === true

    /** The followed sessions, or `undefined` with a daemon that keeps no follows (then any session starts). */
    const followedSessions = (): ReadonlySet<string> | undefined => {
      const follows = useLiveFollowStore.getState()
      return follows.supported ? new Set(follows.sessionIds) : undefined
    }
    /** How many tracked sessions show in this activity. */
    const sharing = (instance: LiveActivity<LiveStatusProps>) =>
      [...tracked.values()].filter((entry) => entry.instance === instance).length
    /** The activity this computer already has on the phone, when sessions may share one. */
    const computerActivity = (): LiveActivity<LiveStatusProps> | null => {
      if (!shared) return null
      for (const entry of tracked.values()) if (entry.instance) return entry.instance
      return null
    }
    /** Local updates only for an activity no other session shares (the daemon draws a shared one). */
    const updateLocally = (entry: Tracked, props: LiveStatusProps) => {
      if (entry.remote || !entry.instance || sharing(entry.instance) > 1) return
      void entry.instance.update(props).catch(() => undefined)
    }
    const palettesOf = (entry: Pick<Tracked, 'palette' | 'paletteLight'>): LivePalettes => {
      const current = livePalettes(currentThemeChoice())
      return {
        palette: entry.palette ?? current.palette,
        paletteLight: entry.paletteLight ?? current.paletteLight,
      }
    }

    const profileName = (profileId: string) =>
      client.hello?.profiles.find((p) => p.id === profileId)?.name ?? profileId

    /** What is saved: the activity of every tracked session and when its done window started. */
    const persist = () => {
      const map: ActivityMap = {}
      for (const [sessionId, entry] of tracked) {
        if (entry.instance) map[sessionId] = { activityId: entry.instance.getId(), doneAt: entry.doneAt }
      }
      void saveActivityMap(map)
    }

    const register = async (sessionId: string, palettes: LivePalettes, activityToken?: string) => {
      const messaging = loadMessaging()
      if (!daemonSupportsLive || !messaging || !platform) return
      try {
        const fcmToken = await messaging.getToken(messaging.getMessaging())
        const relay = await relayFor({ fcmToken, platform, ...(activityToken ? { activityToken } : {}) })
        await client.request({
          type: 'live.register',
          sessionId,
          platform,
          fcmToken,
          ...palettes,
          showTask: useLiveStatusSettings.getState().showTask,
          ...(activityToken ? { activityToken } : {}),
          ...(relay ? { relay } : {}),
          // The app draws the Android notification itself, with Allow / Deny (see push/background.ts).
          ...(platform === 'android' ? { androidDataMessages: true } : {}),
        })
        const entry = tracked.get(sessionId)
        // Only an activity token lets the daemon update an iOS activity.
        if (entry && (activityToken || !entry.instance)) entry.remote = true
      } catch (error) {
        if (error instanceof DaemonRequestError && error.code === 'unknown_type') daemonSupportsLive = false
      }
    }

    /** Registers an iOS activity with its push token, now and whenever the token changes. */
    const registerActivity = (sessionId: string, entry: Tracked) => {
      const { instance } = entry
      if (!instance) return
      const palettes = palettesOf(entry)
      entry.subscription?.remove()
      entry.subscription = instance.addPushTokenListener(
        ({ pushToken }) => void register(sessionId, palettes, pushToken),
      )
      void instance.getPushToken().then((token) => {
        if (token) void register(sessionId, palettes, token)
      })
    }

    const clearEndTimer = (entry: Tracked) => {
      if (entry.endTimer) clearTimeout(entry.endTimer)
      entry.endTimer = null
    }

    /** Stops tracking a session and ends its activity, unless the daemon is the one ending it. */
    const stop = (sessionId: string, props?: LiveStatusProps, { leaveToDaemon = false } = {}) => {
      const entry = tracked.get(sessionId)
      if (!entry) return
      tracked.delete(sessionId)
      entry.subscription?.remove()
      clearEndTimer(entry)
      persist()
      if (leaveToDaemon && entry.remote) return
      // A shared activity stays for the other sessions: the daemon shows the next one.
      if (entry.instance && sharing(entry.instance) > 0) return
      void entry.instance?.end('immediate', props).catch(() => undefined)
    }

    const unregister = (sessionId: string) => {
      stop(sessionId)
      if (daemonSupportsLive) client.send({ type: 'live.unregister', sessionId })
    }

    /** Ends the activity once the done window passes, if the app is still running then. */
    const scheduleEnd = (sessionId: string, entry: Tracked) => {
      clearEndTimer(entry)
      if (entry.doneAt === null) return
      const left = Math.max(0, entry.doneAt + DONE_DISMISS_MS - Date.now())
      entry.endTimer = setTimeout(() => {
        if (tracked.get(sessionId) === entry && entry.doneAt !== null) stop(sessionId)
      }, left)
    }

    const start = (session: Session) => {
      const now = Date.now()
      const existing = tracked.get(session.id)
      if (existing?.instance || (existing && Platform.OS !== 'ios')) {
        // A new turn in the session's live status (also one in its done window): same activity.
        clearEndTimer(existing)
        Object.assign(existing, {
          title: profileName(session.profileId),
          startedAt: now,
          changedAt: now,
          endedAt: null,
          doneAt: null,
          state: session.state,
        })
        persist()
        updateLocally(existing, localLiveProps(session, existing, tRef.current))
        if (existing.instance) registerActivity(session.id, existing)
        else void register(session.id, palettesOf(existing))
        return
      }
      const palettes = livePalettes(currentThemeChoice())
      const entry: Tracked = {
        instance: null,
        title: profileName(session.profileId),
        host: client.hello?.host ?? '',
        startedAt: now,
        changedAt: now,
        endedAt: null,
        ...palettes,
        state: session.state,
        remote: false,
        subscription: null,
        doneAt: null,
        endTimer: null,
      }
      // The computer already shows an activity: the session joins it.
      const joined = computerActivity()
      if (joined) {
        entry.instance = joined
        tracked.set(session.id, entry)
        persist()
        registerActivity(session.id, entry)
        return
      }
      if (Platform.OS === 'ios') {
        try {
          entry.instance = SessionActivity.start(
            localLiveProps(session, entry, tRef.current),
            `remoteharness://session/${session.id}`,
          )
        } catch {
          // Live Activities turned off for the app in iOS Settings.
          return
        }
        tracked.set(session.id, entry)
        persist()
        registerActivity(session.id, entry)
      } else {
        tracked.set(session.id, entry)
        void register(session.id, palettes)
      }
    }

    /**
     * Matches the activities iOS still has with the saved record: adopts the one of each live
     * session (or of a finished turn in its window) and ends the rest. Runs on connect and when the
     * app comes back to the foreground.
     */
    const reconcile = async () => {
      if (Platform.OS !== 'ios') return
      const saved = await loadActivityMap()
      await followsLoaded(FOLLOWS_WAIT_MS)
      if (disposed) return
      const record: ActivityMap = { ...saved }
      for (const [sessionId, entry] of tracked) {
        if (entry.instance) record[sessionId] = { activityId: entry.instance.getId(), doneAt: entry.doneAt }
      }
      const alive = aliveActivities()
      const byId = new Map(alive.map((instance) => [instance.getId(), instance]))
      const { sessions } = useSessionsStore.getState()
      const { enabled } = useLiveStatusSettings.getState()
      const muted = useMuteStore.getState()
      // Activities no record names may be ones the daemon started by push for a followed session.
      const urls = Object.fromEntries(alive.map((instance) => [instance.getId(), activityUrl(instance)]))
      const followed = new Set(useLiveFollowStore.getState().sessionIds)
      const result = reconcileActivities(
        record,
        [...byId.keys()],
        sessions,
        Date.now(),
        { urls, followed },
        { shared },
      )
      for (const id of result.end)
        void byId
          .get(id)
          ?.end('immediate')
          .catch(() => undefined)
      // Tracked sessions whose activity is gone (ended by the daemon or by iOS) stop here.
      for (const [sessionId, entry] of tracked) {
        if (result.adopt[sessionId] !== entry.instance?.getId()) {
          entry.subscription?.remove()
          clearEndTimer(entry)
          tracked.delete(sessionId)
        }
      }
      // Activities a session that must not keep it adopted: ended unless another session keeps them.
      const unwanted = new Set<string>()
      for (const [sessionId, activityId] of Object.entries(result.adopt)) {
        const session = sessions[sessionId]
        const instance = byId.get(activityId)
        if (!session || !instance || tracked.has(sessionId)) continue
        if (!enabled || isMutedSession(session, muted)) {
          unwanted.add(activityId)
          continue
        }
        const now = Date.now()
        const doneAt = result.map[sessionId]?.doneAt ?? null
        const entry: Tracked = {
          instance,
          title: profileName(session.profileId),
          host: client.hello?.host ?? '',
          startedAt: now,
          changedAt: now,
          endedAt: doneAt,
          ...livePalettes(currentThemeChoice()),
          state: session.state,
          remote: false,
          subscription: null,
          doneAt,
          endTimer: null,
        }
        tracked.set(sessionId, entry)
        if (doneAt === null) {
          // The daemon keeps what it knows about the turn (steps, timer) when the same session
          // registers again, and it may have restarted: register the activity's token again.
          registerActivity(sessionId, entry)
        } else {
          scheduleEnd(sessionId, entry)
        }
      }
      for (const activityId of unwanted) {
        const instance = byId.get(activityId)
        if (instance && sharing(instance) === 0) void instance.end('immediate').catch(() => undefined)
      }
      persist()
    }

    const sync = (current: Record<string, Session>, previous: Record<string, Session>) => {
      const { enabled } = useLiveStatusSettings.getState()
      const muted = useMuteStore.getState()
      for (const [id, entry] of tracked) {
        const session = current[id]
        if (!session || !enabled || isMutedSession(session, muted)) {
          unregister(id)
          continue
        }
        if (session.state === entry.state) continue
        const now = Date.now()
        entry.state = session.state
        entry.changedAt = now
        const props = localLiveProps(session, entry, tRef.current)
        if (props.state === 'closed') {
          entry.endedAt = now
          stop(id, { ...props, endedAt: now }, { leaveToDaemon: true })
          continue
        }
        if (props.state === 'done') {
          // Done is an update: the activity stays for the next turn until the window passes.
          entry.endedAt = now
          entry.doneAt = now
          persist()
          scheduleEnd(id, entry)
          updateLocally(entry, { ...props, endedAt: now })
          continue
        }
        if (entry.doneAt !== null) {
          entry.doneAt = null
          clearEndTimer(entry)
          persist()
        }
        updateLocally(entry, props)
      }
      if (AppState.currentState !== 'active') return
      for (const id of sessionsToStart(previous, current, { enabled, muted, followed: followedSessions() })) {
        const session = current[id]
        if (session) start(session)
      }
    }

    // Nothing starts before the saved activities are adopted, so a restart never adds a second one;
    // sessions that turned running meanwhile are caught up from this snapshot.
    const before = useSessionsStore.getState().sessions
    let ready = false
    const offSessions = useSessionsStore.subscribe((state, prev) => {
      if (ready) sync(state.sessions, prev.sessions)
    })
    const resync = () => {
      if (!ready) return
      const { sessions } = useSessionsStore.getState()
      sync(sessions, sessions)
    }
    const offMute = useMuteStore.subscribe(resync)
    // Following a session that is already working starts its live status right away.
    const offFollow = useLiveFollowStore.subscribe((state, prev) => {
      if (!ready || AppState.currentState !== 'active') return
      const { sessions } = useSessionsStore.getState()
      const { enabled } = useLiveStatusSettings.getState()
      const muted = useMuteStore.getState()
      for (const id of state.sessionIds) {
        const session = sessions[id]
        if (prev.sessionIds.includes(id) || tracked.has(id) || !session || !enabled) continue
        if (isMutedSession(session, muted)) continue
        if (session.state === 'running' || session.state === 'waiting') start(session)
      }
    })
    const offSettings = useLiveStatusSettings.subscribe((settings, previous) => {
      resync()
      if (settings.showTask === previous.showTask) return
      // The current task opt-in changed: the daemon learns it with a new registration.
      for (const [sessionId, entry] of tracked) {
        if (entry.instance) registerActivity(sessionId, entry)
        else void register(sessionId, palettesOf(entry))
      }
    })
    const appState = AppState.addEventListener('change', (state) => {
      if (state === 'active' && ready) void reconcile()
    })
    void reconcile().finally(() => {
      if (disposed) return
      ready = true
      sync(useSessionsStore.getState().sessions, before)
    })
    return () => {
      disposed = true
      offSessions()
      offMute()
      offFollow()
      offSettings()
      appState.remove()
      for (const entry of tracked.values()) {
        entry.subscription?.remove()
        clearEndTimer(entry)
      }
    }
  }, [client, demo])
}
