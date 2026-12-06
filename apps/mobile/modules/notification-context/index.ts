import { type NativeModule, requireOptionalNativeModule } from 'expo'

declare class NotificationContextModule extends NativeModule {
  /** Replaces the notification context in the App Group (JSON, see `features/push/notification-context.ts`). */
  setContext(json: string): void
  /** The stored context, `null` before the first write. */
  getContext(): string | null
}

/**
 * iOS only. `null` on Android and on binaries built before the module (an over-the-air update): the
 * Notification Service Extension is not there either, so pushes keep their plain text.
 */
export const NotificationContext =
  requireOptionalNativeModule<NotificationContextModule>('NotificationContext')
