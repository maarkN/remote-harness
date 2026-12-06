## 1. Session list

- [x] 1.1 Empty list: primary New Session button above the launcher instructions (secondary text reworded)

## 2. Shake to report

- [x] 2.1 Off by default (`saved === 'on'`), and ignored while a text field has focus (`TextInput.State.currentlyFocusedInput()`)

## 3. Settings

- [x] 3.1 `developer-unlock.ts` (`countTap`, `showDeveloperDetails`) with Vitest tests; `developer-store.ts` persisted in SecureStore, restored at start
- [x] 3.2 `AppUpdatesCard`: seven taps on the version toggle developer mode (transient status); runtime, update and channel selector only with developer details
- [x] 3.3 App section: performance numbers only with developer details; the App row's summary drops the channel otherwise (test)
- [x] 3.4 Appearance no longer offers the list density (it stays in the list's filter chips); unused strings removed

## 4. Strings and verification

- [x] 4.1 Strings in en-US, pt-BR and es-ES (parity tests green)
- [x] 4.2 `pnpm turbo run typecheck test` (without the Go relay), Biome with `--error-on-warnings`, `npx expo export --platform ios`
