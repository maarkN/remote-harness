import type { PushPermission } from './push-state'

/** The fields of an `expo-notifications` permission response this app reads. */
export type NotificationPermissionResponse = {
  /** iOS reports a provisional grant as `undetermined`; this app never asks for one. */
  status: 'granted' | 'denied' | 'undetermined'
  granted: boolean
}

/** The notification permission as the read (never prompting) reports it. */
export function pushPermissionOf(
  response: NotificationPermissionResponse,
): Exclude<PushPermission, 'unknown'> {
  if (response.granted) return 'granted'
  return response.status === 'undetermined' ? 'notAsked' : 'denied'
}

/**
 * Whether the Notifications step follows the device name step of pairing (#656): only when the
 * system was never asked, push is on for this phone and the build has it; never in the demo.
 */
export function notificationStepDue(input: {
  enabled: boolean
  firebase: boolean
  demo: boolean
  permission: PushPermission
}): boolean {
  return input.enabled && input.firebase && !input.demo && input.permission === 'notAsked'
}
