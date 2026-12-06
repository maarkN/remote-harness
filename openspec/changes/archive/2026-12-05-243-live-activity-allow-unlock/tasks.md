## 1. Native intent

- [x] 1.1 `expo-widgets` patch: `AuthenticatedLiveActivityUserInteraction` (`authenticationPolicy = .requiresAuthentication`) in `ios/Widgets/AppIntent.swift`, and `ios/Widgets/Buttons.swift` picking it for `auth:` targets (Live Activity) and `app:auth:` targets (widget); `pnpm patch-commit`, lockfile hash updated, and the new Swift typechecks against the iOS SDK

## 2. Targets

- [x] 2.1 `features/live-status/logic.ts`: Allow targets carry `auth:`; `liveAction` accepts Allow only with it (Deny with or without); `logic.test.ts` covers both
- [x] 2.2 `features/widgets/logic.ts`: `widgetTarget('allow', …)` is `app:auth:allow:…`; `parseWidgetTarget` refuses an unmarked Allow; `logic.test.ts` updated
- [x] 2.3 `SessionActivity.tsx` and `SessionsWidget.tsx` use the marked Allow targets

## 3. Waiting layout

- [x] 3.1 `SessionActivity.tsx`: no Open link while waiting (and no unused `link`), Deny and Allow at `controlSize('regular')` with 12 pt between them, doc comment updated

## 4. Verification

- [x] 4.1 `pnpm turbo run typecheck test` (without the Go relay), Biome with `--error-on-warnings` and `npx expo export --platform ios` are green
- [x] 4.2 The app and its widget extension compile for the iOS simulator with the patched `expo-widgets` (`expo prebuild`, `xcodebuild`); the waiting card's fit and the unlock prompt are checked on a device (PR test plan)
