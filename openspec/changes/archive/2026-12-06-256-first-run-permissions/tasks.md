## 1. Language

- [x] 1.1 Remove the first-launch language step (route `app/language.tsx`, `LanguageScreen`, the root `Stack.Screen`, `chosen`, `previewLanguage`, `language.intro` / `language.continue`); `(main)` redirects to `/pair` without credentials — verified by typecheck and the i18n parity test
- [x] 1.2 Language card in Settings → App: hint and Open Settings (`Linking.openSettings()`) — strings in the three catalogs, parity test green

## 2. Notifications in context

- [x] 2.1 `features/push/permission.ts`: pure `pushPermissionOf` and `notificationStepDue` with Vitest tests; `readPushPermission` and `askForNotifications`; `PushPermission` gains `notAsked`; `pushIssue` reports `permissionNotAsked` (tests updated)
- [x] 2.2 `usePush`: read on connect, ask only when the toggle turns on, register when the permission becomes `granted` — typecheck, existing push tests green
- [x] 2.3 Notifications step (`/notifications-intro`, Continue / Not Now) and Name this device going there when due; Settings → Notifications "not asked yet" with Request Access… — strings in the three catalogs

## 3. Permission prompts

- [x] 3.1 Pairing camera card: active-voice rationale, Continue; when denied for good, Open Settings beside Paste the link
- [x] 3.2 Settings → Permissions: Request Access…, no Photos row (`mapPhotoLibraryPermission` removed with its tests), notifications through `askForNotifications`
- [x] 3.3 Open Settings at each denial: composer camera (alert), problem report camera and audio note, recording overlay
- [x] 3.4 Active-voice purpose strings in `app.config.ts` (en, pt-BR, es)

## 4. Verification

- [x] 4.1 `pnpm turbo run typecheck test` (without the Go relay), Biome with `--error-on-warnings`, `npx expo export --platform ios`
- [x] 4.2 PR test plan lists the device checks (first launch on Pair in the phone's language, Notifications step after Name, no prompt on connect, Open Settings buttons, per-app language from the phone's settings)
