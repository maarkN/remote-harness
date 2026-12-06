## 1. Siri

- [x] 1.1 Handler `replyTarget` (resolves the session, sends nothing, says "Send “…” to “…”?") with tests; `assistant.confirmSend` in the three catalogs
- [x] 1.2 `AssistantIntents.swift`: Reply asks `replyTarget` and confirms with `.send` before `reply`; Answer confirms with `.custom` Allow / Deny; App Shortcuts with short titles and SF Symbols; strings (Cancel, short titles, answers without the app name) in `strings.ts` — strings test, `swiftc -typecheck`

## 2. Quick actions

- [x] 2.1 Static quick actions in the Info.plist with translated titles (`app.config.ts`, config test)
- [x] 2.2 iOS module: dynamic quick actions from `setSessions` (up to two), app delegate subscriber, `takeQuickAction` / `onQuickAction`
- [x] 2.3 JS routing (`quickActionTarget` pure with tests): New session, the list filtered to waiting sessions (filter request store), a session

## 3. Discoverability

- [x] 3.1 Siri tip card in Settings → Voice (iOS): the phrases and Open Shortcuts, in the three languages

## 4. Verification

- [ ] 4.1 `pnpm turbo run typecheck test` (without the Go relay), Biome with `--error-on-warnings`, `npx expo export --platform ios`, prebuild and a simulator build
- [ ] 4.2 PR test plan lists the device checks (Siri confirmations, App Shortcuts in Shortcuts and Spotlight, quick actions cold and warm, the tip)
