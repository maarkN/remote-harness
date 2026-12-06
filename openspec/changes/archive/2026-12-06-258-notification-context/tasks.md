## 1. Shared short-target table

- [x] 1.1 Move `stepTarget` and the one-line form to `packages/protocol/src/tool-target.ts` (`toolTarget`, `toolLine`), export them, move their tests; the daemon's live status imports them — protocol and daemon tests green

## 2. Daemon payload

- [x] 2.1 `PushMessage` `threadId` / `mutable` / `interruptionLevel`; `buildMulticast` writes them in `aps` (tests of the FCM payload)
- [x] 2.2 `PushService`: thread and mutable on session pushes, `SESSION` category when none, Time Sensitive for permission / question / plan, Passive for `scheduleRan` (tests)
- [x] 2.3 `LiveStatusService.shows(sessionId, token)`; `notify` leaves out iPhones with a registered activity for `Stop`, `Notification` and `PermissionRequest`; wired in `main.ts` (tests)
- [x] 2.4 Live status: alert + sound on the iOS update that turns to waiting or done, not with an app in the foreground (`LiveMessage.alert` on `update`, tests)

## 3. App: notification context

- [x] 3.1 `notification-context.ts`: pure builder and merge per computer (caps, tool permissions only, unpaired computers dropped) with tests
- [x] 3.2 `modules/notification-context`: iOS `setContext(json)` into the App Group, JS wrapper that is a no-op without the native module; written from `useWidgets` and `refreshWidgetsInBackground`
- [x] 3.3 Categories: `previewPlaceholder` on every category, `SESSION` category, `checkmark` / `xmark` icons; strings in en-US, pt-BR and es-ES

## 4. Native

- [x] 4.1 Patch `expo-notifications@57.0.23`: optional `icon` on action options (`UNNotificationActionIcon`)
- [x] 4.2 `NotificationService.swift` (rewrite from the context, fallback as sent) — `swiftc -typecheck` against the iOS SDK
- [x] 4.3 Config plugin: the extension target (Info.plist, entitlements with the App Group, embed, dependency, team), the time-sensitive entitlement on the app — `expo prebuild --platform ios` and the generated project checked; config test

## 5. Verification

- [x] 5.1 `pnpm turbo run typecheck test` (without the Go relay), Biome with `--error-on-warnings`, `npx expo export --platform ios`
- [x] 5.2 PR test plan lists the device checks (named permission notification, no duplicate with a Live Activity, Time Sensitive in a Focus, hidden previews, action symbols, thread grouping)
