## Context

See proposal.md › Why. Today `usePush` (mounted by the `(main)` layout) calls `requestPermission` on every `client.onReady` while the per-phone push toggle is on, so the first connection after pairing shows the system prompt. Without credentials the `(main)` layout redirects to `/language` until a language preference is saved (`useLanguageStore.chosen`). Pairing ends with `router.replace('/name-device')`, whose Save and Skip `router.replace('/')`.

## Goals / Non-Goals

**Goals:** no system prompt the user did not start; one place that knows how to read and request the notification permission; the first screen is Pair.

**Non-Goals:** hands-free's own speech permission request (it starts from a user action already); a "first session" trigger for notifications (the step after pairing and Settings cover it); dropping `NSPhotoLibraryUsageDescription` (expo-image-picker links the Photos API, and App Store Connect rejects a binary that does without the string).

## Decisions

- **Permission module out of `use-push.ts`.** `features/push/permission.ts` holds `readPushPermission()` (no prompt: `expo-notifications` `getPermissionsAsync`, mapped by the pure `pushPermissionOf` to `granted` / `denied` / `notAsked`) and `askForNotifications()` (RN Firebase `requestPermission` on iOS, the Android 13+ system prompt on Android, as before), which also writes the result to `usePushState`. `usePush` registers with `readPushPermission` on `onReady` and with `askForNotifications` only when the toggle turns on; it subscribes to `usePushState.permission` and registers when it becomes `granted`, so a grant from the intro step, Settings → Notifications or Settings → Permissions registers without reconnecting, even if `(main)` mounted after the grant (its `onReady` then finds `granted`). Alternative: an "asker" callback registered by `usePush` — rejected because the intro step is a root modal that can be shown before `(main)` is mounted.
- **`PushPermission` gains `notAsked`.** `unknown` stays for "not read yet". `pushIssue` reports `permissionNotAsked` right after `noFirebase`; the card shows Request Access… for it.
- **The intro step is a route** (`/notifications-intro`, root modal like Name this device), chosen by the pure `notificationStepDue({ enabled, firebase, demo, permission })`. Name this device reads the permission on mount (`readPushPermission`) and its Save/Skip go to `/notifications-intro` when due, else `/`; until the read resolves it goes to `/` (the step is skipped rather than delayed).
- **Language step removed outright** (route, screen, `chosen`, `previewLanguage`, the `language.intro` / `language.continue` strings). The saved preference keeps being restored before the first frame. The Language card gets an Open Settings button (`Linking.openSettings()`): with `expo-localization`'s `supportedLocales` the app already declares its three languages, so iOS (and Android 13+) offer a per-app language there, which `getLocales()` reports and "Same as the phone" follows on the next foreground (`syncDeviceLanguage`).
- **Denied messages.** The composer's camera denial becomes a native alert with Open Settings and Cancel (the composer's error line has no room for a button); the problem report keeps its notice line and adds an Open Settings button under it when the notice is a denial; the recording overlay's denied state gets Cancel and Open Settings; the pairing camera card shows Open Settings next to Paste the link once the system cannot ask again.
- **Photos row dropped on both platforms.** The library path uses the system picker (PHPicker on iOS, the Photo Picker on Android) and the Android manifest does not declare a media permission, so the row could only ever read "Not asked" or fail. `mapPhotoLibraryPermission` goes with it.

## Risks / Trade-offs

- [Users who tap Not Now never get pushes] → Settings → Notifications says "not asked yet" with Request Access…, and the Push toggle asks when turned on.
- [Purpose strings change the iOS runtime fingerprint] → they only take effect with the next store build; the PR says so.
- [An installed build that was asked already] → unaffected: a granted or denied permission is read, not asked.
