## 1. Snapshot

- [x] 1.1 `WidgetRequest.session` / `line` (title and `toolLine(tool, toolTarget(…))`), `WidgetSnapshot.paletteLight`, palettes from `livePalettes` in `snapshotOf` and kept by background refreshes (tests)

## 2. Layout

- [x] 2.1 `SessionsWidget.tsx`: palette by appearance, dark colors without the background, no header icon, request block with Deny / prominent Allow 12 pt apart and no session rows, circular label 11 pt, sample content before any snapshot
- [x] 2.2 Gallery description starting with a verb in en-US, pt-BR and es-ES (catalog parity test)

## 3. Verification

- [ ] 3.1 `pnpm turbo run typecheck test` (without the Go relay), Biome with `--error-on-warnings`, `npx expo export --platform ios`
- [ ] 3.2 PR test plan lists the device checks (light/dark Home Screen, StandBy, tinted and clear modes, request block, gallery preview)
