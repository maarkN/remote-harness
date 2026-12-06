import * as Notifications from 'expo-notifications'
import { Platform } from 'react-native'
import { loadMessaging } from './firebase'
import { pushPermissionOf } from './permission-logic'
import { type PushPermission, usePushState } from './push-state'

/** The notification permission, read without ever prompting; `unknown` when the system does not answer. */
export async function readPushPermission(): Promise<PushPermission> {
  try {
    return pushPermissionOf(await Notifications.getPermissionsAsync())
  } catch {
    return 'unknown'
  }
}

/**
 * The system prompt: RN Firebase on iOS when the build has it; otherwise (and on Android, where
 * Firebase always answers "authorized") the system prompt of Android 13+ / iOS, which only shows
 * while the system can still ask.
 */
async function request(): Promise<boolean> {
  const messaging = Platform.OS === 'ios' ? loadMessaging() : null
  if (messaging) {
    const status = await messaging.requestPermission(messaging.getMessaging())
    return (
      status === messaging.AuthorizationStatus.AUTHORIZED ||
      status === messaging.AuthorizationStatus.PROVISIONAL
    )
  }
  const current = await Notifications.getPermissionsAsync()
  if (current.granted) return true
  if (!current.canAskAgain) return false
  return (await Notifications.requestPermissionsAsync()).granted
}

/**
 * Asks for notifications and records the answer in `usePushState`, where `usePush` picks up a grant
 * and registers without reconnecting. Only call it from something the user just did (the
 * Notifications step, Request Access…, the Push toggle): never on connect (#656).
 */
export async function askForNotifications(): Promise<PushPermission> {
  let permission: PushPermission
  try {
    permission = (await request()) ? 'granted' : 'denied'
  } catch {
    permission = await readPushPermission()
  }
  usePushState.setState({ permission })
  return permission
}
