import Constants from 'expo-constants'
import * as Notifications from 'expo-notifications'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { AppState, Platform } from 'react-native'
import { useConnectionStore } from '@/core/connection'
import type { TFunction } from '@/core/i18n/create'
import { devicePlatform } from '@/core/platform/platform'
import { reportedForeground } from '@/features/hands-free/background'
import { useHandsFreeStore } from '@/features/hands-free/store'
import { openSession as openSessionScreen } from '@/features/sessions/open-session'
import { switchToComputer } from '@/features/sessions/switch-computer'
import { requestVoiceReply } from '@/features/voice/voice-request-store'
import { answerAction, canAnswerInBackground, showDataMessage } from './background'
import { loadMessaging } from './firebase'
import {
  ACTION_ALLOW,
  ACTION_DENY,
  extractPushData,
  isTestPush,
  PERMISSION_CATEGORY,
  type PushData,
  SESSION_CATEGORY,
} from './payload'
import { askForNotifications, readPushPermission } from './permission'
import { createTapDeduper, LIVE_STATUS_CHANNEL_ID, NOTIFICATION_CHANNEL_ID } from './platform'
import { relayFor } from './push-relay'
import { usePushSettings } from './push-settings-store'
import { usePushState } from './push-state'
import { pushRelayUrl } from './relay'
import {
  ACTION_REPLY_VOICE,
  TURN_CATEGORY,
  TURN_CHANNEL_ID,
  TURN_QUEUE_CATEGORY,
  turnCategoryActions,
} from './turn'

Notifications.setNotificationHandler({
  // In the foreground the app shows the event itself (and the daemon skips push anyway), except for
  // the test the user just asked for.
  handleNotification: async (notification) => ({
    shouldShowBanner: isTestPush(notification.request),
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
})

const isAndroid = Platform.OS === 'android'
const firstTap = createTapDeduper()

async function registerCategory(t: TFunction) {
  // Shown instead of "Notification" when previews are hidden (iOS).
  const session = { previewPlaceholder: t('push.preview.session') }
  await Notifications.setNotificationCategoryAsync(
    PERMISSION_CATEGORY,
    [
      {
        identifier: ACTION_ALLOW,
        buttonTitle: t('permissions.allow'),
        // `icon` (an SF Symbol) comes from the expo-notifications patch; older builds ignore it.
        options: { opensAppToForeground: false, isAuthenticationRequired: true, icon: 'checkmark' },
      },
      {
        identifier: ACTION_DENY,
        buttonTitle: t('permissions.deny'),
        options: { opensAppToForeground: false, isDestructive: true, icon: 'xmark' },
      },
    ],
    { previewPlaceholder: t('push.preview.permission') },
  )
  await Notifications.setNotificationCategoryAsync(SESSION_CATEGORY, [], session)
  // Turn pushes: every action needs an unlock; without the background task (an older Android
  // binary) they open the app, which then sends the answer.
  const labels = {
    reply: t('push.actions.reply'),
    replyPlaceholder: t('push.actions.replyPlaceholder'),
    send: t('common.send'),
    voice: t('push.actions.voice'),
    interrupt: t('push.actions.interrupt'),
    sendNext: t('push.actions.sendNext'),
  }
  const background = canAnswerInBackground()
  for (const [category, queue] of [
    [TURN_CATEGORY, false],
    [TURN_QUEUE_CATEGORY, true],
  ] as const) {
    const actions = turnCategoryActions(queue, labels).map((action) => ({
      ...action,
      options: {
        ...action.options,
        opensAppToForeground: action.options.opensAppToForeground || !background,
      },
    }))
    await Notifications.setNotificationCategoryAsync(category, actions, session)
  }
}

/** High-importance channel the daemon targets; Android 13+ only asks for permission once one exists. */
async function registerChannel(t: TFunction) {
  if (!isAndroid) return
  await Notifications.setNotificationChannelAsync(NOTIFICATION_CHANNEL_ID, {
    name: t('push.channelName'),
    description: t('push.channelDescription'),
    importance: Notifications.AndroidImportance.HIGH,
  })
  // Turn pushes drawn by the app: private on a secure lock screen, so Reply / Interrupt need an unlock.
  await Notifications.setNotificationChannelAsync(TURN_CHANNEL_ID, {
    name: t('push.turnChannelName'),
    description: t('push.turnChannelDescription'),
    importance: Notifications.AndroidImportance.HIGH,
    lockscreenVisibility: Notifications.AndroidNotificationVisibility.PRIVATE,
  })
  // Live status: silent, no heads-up, replaced in place on each update.
  await Notifications.setNotificationChannelAsync(LIVE_STATUS_CHANNEL_ID, {
    name: t('liveStatus.channelName'),
    description: t('liveStatus.channelDescription'),
    importance: Notifications.AndroidImportance.LOW,
    sound: null,
    enableVibrate: false,
  })
}

function openSession(data: PushData) {
  if (!firstTap(data.requestId ?? `${data.sessionId}:${data.event ?? ''}`, Date.now())) return
  // A notification from another paired computer switches to it first.
  void switchToComputer(data.daemonId).then(() => openSessionScreen(data.sessionId))
}

async function handleResponse(response: Notifications.NotificationResponse) {
  const data = extractPushData(response.notification.request)
  if (!data) return
  // Reply by voice: the session's composer starts recording and sends when it ends.
  if (response.actionIdentifier === ACTION_REPLY_VOICE) {
    requestVoiceReply(data.sessionId)
    void switchToComputer(data.daemonId).then(() => openSessionScreen(data.sessionId))
    return
  }
  const answer = answerAction(response)
  if (answer) {
    if (!(await answer)) openSession(data)
    return
  }
  openSession(data)
}

/** Android: taps on notifications shown by FCM while the app was in the background or closed. */
function listenToFcmTaps(): () => void {
  const messaging = isAndroid ? loadMessaging() : null
  if (!messaging) return () => {}
  const m = messaging.getMessaging()
  const open = (message: { data?: unknown } | null) => {
    const data = message ? extractPushData({ content: { data: message.data } }) : null
    if (data) openSession(data)
  }
  void messaging.getInitialNotification(m).then(open)
  return messaging.onNotificationOpenedApp(m, open)
}

/** Android: live status data messages that arrive with the app in front are drawn here. */
function listenToLiveMessages(): () => void {
  const messaging = isAndroid ? loadMessaging() : null
  if (!messaging) return () => {}
  return messaging.onMessage(messaging.getMessaging(), (message) => {
    void showDataMessage(message.data)
  })
}

/** Registers the FCM token with the daemon, reports foreground state and routes notification taps. */
export function usePush() {
  const client = useConnectionStore((s) => s.client)
  // The offline demo never registers for push (no permission prompt, no token).
  const demo = useConnectionStore((s) => s.demo)
  const { t } = useTranslation()

  // Notification buttons and the Android channel follow the app language.
  useEffect(() => {
    void registerCategory(t)
    void registerChannel(t).catch(() => undefined)
  }, [t])

  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener((r) => void handleResponse(r))
    void Notifications.getLastNotificationResponseAsync().then((r) => {
      if (r) void handleResponse(r)
    })
    const offFcm = listenToFcmTaps()
    const offLive = listenToLiveMessages()
    return () => {
      sub.remove()
      offFcm()
      offLive()
    }
  }, [])

  useEffect(() => {
    if (!client || demo) return
    // With hands-free on the app reads the events aloud, so it counts as the foreground (no push).
    const report = () =>
      client.send({
        type: 'app.visibility',
        foreground: reportedForeground(
          AppState.currentState,
          useHandsFreeStore.getState().sessionId !== null,
        ),
      })
    const appState = AppState.addEventListener('change', report)
    const offReady = client.onReady(report)
    const offHandsFree = useHandsFreeStore.subscribe((state, previous) => {
      if ((state.sessionId !== null) !== (previous.sessionId !== null)) report()
    })

    const messaging = loadMessaging()
    const platform = devicePlatform(Platform.OS)
    usePushState.setState({
      firebase: messaging !== null,
      relayConfigured: pushRelayUrl(Constants.expoConfig?.extra) !== null,
    })
    let offToken: (() => void) | undefined
    if (messaging) {
      const m = messaging.getMessaging()
      // Daemons without a Firebase service account send through the push relay with this grant.
      const sendToken = async (token: string) => {
        const relay = platform ? await relayFor({ fcmToken: token, platform }) : undefined
        // `turnActions`: this build draws turn pushes itself on Android (data messages with actions).
        // `widgets`: it has widgets, fed by the daemon's content-free widget refresh push.
        client.send({
          type: 'device.register',
          fcmToken: token,
          platform,
          turnActions: true,
          widgets: true,
          ...(relay ? { relay } : {}),
        })
        usePushState.setState({ token, relay: relay !== undefined })
      }
      // `ask`: only when the user just turned push on. Connecting reads the permission and never
      // prompts (#656): a phone never asked waits for the Notifications step or Settings.
      const register = async (ask: boolean) => {
        try {
          const permission = ask ? await askForNotifications() : await readPushPermission()
          usePushState.setState({ permission })
          if (permission !== 'granted') return
          await sendToken(await messaging.getToken(m))
        } catch {
          // Push is optional: the app keeps working without it.
        }
      }
      // Push turned off on this phone: the daemon forgets the token instead, and nothing is asked.
      const unregister = async () => {
        try {
          const token = usePushState.getState().token ?? (await messaging.getToken(m))
          client.send({ type: 'device.unregister', fcmToken: token })
        } catch {
          // No token to forget.
        }
      }
      const sync = (ask: boolean) => (usePushSettings.getState().enabled ? register(ask) : unregister())
      const offReadyToken = client.onReady(() => void sync(false))
      // Turning push on is the user asking for it: that one may show the system prompt.
      const offEnabled = usePushSettings.subscribe((state, previous) => {
        if (state.enabled !== previous.enabled) void sync(state.enabled)
      })
      // Granted elsewhere (the Notifications step, Request Access…, the system settings): register
      // now. From `unknown` it is this hook's own read, which registers by itself.
      const offPermission = usePushState.subscribe((state, previous) => {
        if (state.permission !== 'granted' || previous.permission === 'granted') return
        if (previous.permission === 'unknown') return
        if (usePushSettings.getState().enabled) void register(false)
      })
      const offRefresh = messaging.onTokenRefresh(m, (token) => {
        if (usePushSettings.getState().enabled) void sendToken(token)
      })
      // Back from the system settings with notifications turned on: register without reconnecting
      // (through `offPermission`). Only reads: asking here would prompt on every return to the app.
      const retry = AppState.addEventListener('change', (state) => {
        const current = usePushState.getState().permission
        if (state !== 'active' || (current !== 'denied' && current !== 'notAsked')) return
        void readPushPermission().then((permission) => {
          if (permission === 'granted') usePushState.setState({ permission })
        })
      })
      offToken = () => {
        offReadyToken()
        offEnabled()
        offPermission()
        offRefresh()
        retry.remove()
      }
    }
    return () => {
      appState.remove()
      offReady()
      offHandsFree()
      offToken?.()
    }
  }, [client, demo])
}
