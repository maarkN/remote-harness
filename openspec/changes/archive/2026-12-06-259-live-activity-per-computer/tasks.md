## 1. Protocol

- [x] 1.1 `LiveStatusProps.summary` / `paletteLight`, `live.register.paletteLight`, `LiveFollowDevice.paletteLight`, `auth.ok.live.shared` (protocol tests)

## 2. Daemon: one activity per computer

- [x] 2.1 Pure helpers in `status.ts`: `liveRank`, `focusOf`, `summaryLine` with `live.summary` strings in en-US, pt-BR and es-ES (tests)
- [x] 2.2 `LiveStatusService`: groups by phone and activity token (focus props, summary, alert only on the focus, send rules, leave without ending, token rotation, `paletteLight` echo, `activityOn`) (tests)
- [x] 2.3 Followed turns join the phone's activity of this computer; `auth.ok.live.shared` (tests)

## 3. App

- [x] 3.1 Palettes: `livePalettes(theme)` (dark and light slots) sent in registrations, follows and local props (tests)
- [x] 3.2 `sessionsToStart` with the followed set; `reconcileActivities` `shared` option (tests)
- [x] 3.3 `useLiveStatus`: join the computer's activity, end it with the last session, no local updates on a shared one; settings text in three languages

## 4. Layout and assets

- [x] 4.1 `SessionActivity.tsx`: palette by appearance, 13 pt+ medium, no notified/counters, summary, privacy, symbols and short timers with limited variants, keyline/system action colors, focus URL
- [x] 4.2 `expo-widgets` patch: limited variants (iOS 27), `keylineTint`, `systemActionColor`, layout `url`; types
- [x] 4.3 `icons.mts`: transparent mark and agent glyphs; template intent in `withLiveActivityIcon` (config test)

## 5. Verification

- [x] 5.1 `pnpm turbo run typecheck test` (without the Go relay), Biome with `--error-on-warnings`, `npx expo export --platform ios`, prebuild and a simulator build
- [x] 5.2 PR test plan lists the device checks (one activity for three sessions, focus and alerts, minimal/compact symbols, limited island, light/dark/Always-On, redaction)
