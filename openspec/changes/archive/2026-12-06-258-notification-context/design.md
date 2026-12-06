## Context

Pushes carry no session content (CLAUDE.md, "Content-free payload"): the permission push is "Permission pending" plus the profile name. The phone, however, already holds the session titles and the pending requests it fetched over the Noise channel, in the foreground or in a widget refresh in the background. The live status (Live Activity) is a separate channel that already carries the session title and the current step with a short target cut by the daemon's fixed table (`stepTarget` in `features/live-status/status.ts`).

## Goals / Non-Goals

**Goals:** name the session and the tool in the permission notification without adding anything to the payload; no plain push for what a Live Activity already shows; Time Sensitive for requests that block a session; a placeholder for hidden previews; action symbols; one thread per session.

**Non-Goals:** fetching from the daemon inside the extension (it would need the Noise stack in Swift); notification content for Android (the system draws it from the payload, unchanged); waking phones without widgets to refresh the context.

## Decisions

### Notification context in the App Group

The extension cannot read SecureStore or the SQLCipher cache. The app writes a small JSON document under one key of the App Group's `UserDefaults` (the suite `expo-widgets` already uses for the widget timeline, which holds the same titles):

```json
{ "v": 1, "computers": { "<daemonId>": {
  "sessions": { "<sessionId>": "api-refactor" },
  "requests": { "<requestId>": "Bash · pnpm test" } } } }
```

- Built by a pure function (`notificationContext` in `features/push/notification-context.ts`, tested): at most 100 sessions per computer (most recently updated first), titles cut to 80 characters, empty titles skipped; tool permissions only (no questions or plans), their line from `toolLine(tool, input)`.
- Written by `modules/notification-context` (`setContext(json)` on iOS, a no-op elsewhere and on builds without the module), from the same two places that publish the widgets: `useWidgets` (foreground, the active computer) and `refreshWidgetsInBackground`. Each write replaces one computer's part and drops computers no longer paired. Same data protection class as the widget timeline (until first unlock).
- Alternative considered: a `target` field in `PermissionRequestInfo` computed by the daemon. It would also need the app's table for older daemons; sharing the table is simpler.

### One short-target table, in the protocol

`stepTarget` and the one-line form (`Bash · pnpm test`, MCP tools shortened to their last segment) move from the daemon to `packages/protocol/src/tool-target.ts`. The daemon's live status imports them; the app uses them for the context. The tests move with them. Nothing else of the input is ever written to the context.

### The extension

A Notification Service Extension target (`RemoteHarnessNotificationService`, bundle `<app>.notification-service`, App Group entitlement) is added by a config plugin in `app.config.ts`, after `expo-widgets` created its target and the "Embed Foundation Extensions" phase, which the new product joins. Its Swift (`modules/notification-context/extension/NotificationService.swift`) is copied at prebuild. It reads `sessionId`, `requestId` and `daemonId` from the push's data, looks the session up (that computer first, then any), and when found sets the title to the session title, the subtitle to the push's title and, when the request is known, the body to its line. Anything missing, malformed or late (`serviceExtensionTimeWillExpire`) delivers the push as sent.

### Daemon payload

`PushMessage` gains `threadId`, `interruptionLevel` and `mutable`. `buildMulticast` writes them as `aps.threadId` / `aps.mutableContent` (firebase-admin turns them into `thread-id` / `mutable-content`) and `aps['interruption-level']`; Android ignores them. `PushService` sets: `threadId` and `mutable` on every push with a session id; `time-sensitive` on permission requests (tool, question, plan); `passive` on `scheduleRan`; the generic category `SESSION` on session pushes with no other. The push relay already passes `apns` through. The time-sensitive entitlement goes on the app (`ios.entitlements`); with automatic signing the capability is added to the App ID at the next store build.

### No plain push next to a Live Activity

`LiveStatusService.shows(sessionId, fcmToken)` is true for an iOS registration with its own activity token (not one awaiting the token of an activity started by push). `PushService.notify` takes it through a late-bound option (the live status feature is registered after push in `main.ts`) and leaves those iPhones out of `Stop`, `Notification` and `PermissionRequest` pushes; reminders, schedules and tests still go. `LiveStatusService` adds `alert` (title: session title, else profile name; body: the translated state) and `sound: default` to the iOS update whose state changes to waiting or done, unless a connected app is in the foreground. An activity the user dismissed while the app is closed is a known gap: the app unregisters it when it next runs (existing reconcile), and until then that session's changes alert nowhere. The issue accepts this trade-off in favor of no duplicates.

### Action symbols and placeholder

`expo-notifications` 57.0.23 builds `UNNotificationAction` without an icon. A pnpm patch adds an optional `icon` (SF Symbol name) to the action options, used with `UNNotificationActionIcon(systemImageName:)`. The categories get `previewPlaceholder` from the catalogs; a `SESSION` category (no actions) is registered for the placeholder of the other session pushes.

## Risks / Trade-offs

- [Context out of date] A request created while the app is suspended is unknown until the next refresh → the body falls back to the profile name; the session title is almost always known.
- [Store build needed] The extension, the entitlement, the module and the patch are native → they reach phones with the next store build; over the air the app only gains the context writer's no-op call and the categories' placeholder strings.
- [Signing] A new extension bundle id and a new capability → automatic signing with the App Store Connect key registers them (`make build-ios` already passes `-allowProvisioningUpdates`).
