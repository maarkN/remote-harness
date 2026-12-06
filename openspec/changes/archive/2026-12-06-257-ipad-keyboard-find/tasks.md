## 1. Find from the keyboard

- [x] 1.1 `findTarget(pathname)` in `shortcuts/logic.ts` with tests; ⌘F opens or focuses the conversation's find bar, ⌘K and ⌥⌘F focus the list search; `findFocus` request in the shortcuts store
- [x] 1.2 `FindBar`: focus on request, ⌘G / ⇧⌘G (older / newer) and Esc (passes when another field is focused) while its screen is focused — typecheck

## 2. Esc on overlays

- [x] 2.1 Esc closes the permission mode picker (both modals) and the image viewer without leaving the screen — typecheck

## 3. Titles in the system list

- [x] 3.1 Patch `react-native-key-command@1.0.18` (iOS): `title` on `HardwareShortcut`, read from the JSON, set as `title` and `discoverabilityTitle` — `pnpm install --frozen-lockfile` applies it
- [x] 3.2 `keyCommandTitles(t, keys)` (pure, tests) and title-aware `sync` in `key-commands.ts` (title only with a live handler; re-register on change); `useKeyCommandTitles` in the root shell — tests and typecheck
- [x] 3.3 Keyboard shortcuts sheet rows (⌘F, ⌘K ⌥⌘F, ⌘G ⇧⌘G) and every title in en-US, pt-BR and es-ES — parity test green

## 4. Verification

- [x] 4.1 `pnpm turbo run typecheck test` (without the Go relay), Biome with `--error-on-warnings`, `npx expo export --platform ios`
- [x] 4.2 PR test plan lists the device checks (⌘F / ⌘G on iPad and iPhone, Esc on the find bar, mode picker and image viewer, hold ⌘ overlay and menu bar in two languages)
