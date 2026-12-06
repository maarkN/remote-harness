## 1. Shared feedback pieces

- [x] 1.1 `src/core/feedback/status-store.ts` (`showStatus`, `dismissStatus`, replace with a fresh id) with Vitest tests
- [x] 1.2 `useScreenReader` / `useAutoDismiss` (no timer while a screen reader runs, announce on appear) and `TransientBar`; `UndoBar` rebuilt on it; `StatusHost` mounted in the root layout with haptics by tone
- [x] 1.3 `showChoices` (action sheet with anchor on iOS, alert on Android) and `pressAnchor` in `src/ui`; `copyText` / `useCopied` moved to `src/ui` and showing the status for menu copies; `LoadingRow`

## 2. Alerts out

- [x] 2.1 Quick-action failures to the transient status: session screen (model, session actions), profiles, notifications, mute controls, mode selector, sessions list, queue card, schedules list
- [x] 2.2 Commit panel: failures inline, commit / push / pull request done in the transient status with Open
- [x] 2.3 Schedule editor: save and delete failures inline
- [x] 2.4 Polishing unavailable in the transient status; revoked notice as a card on the pairing screen (or the status when other computers remain)
- [x] 2.5 Attach and the shared-checkout choice through `showChoices`, anchored to their buttons

## 3. Announced banners, loading, copy

- [x] 3.1 Notice banner: timer through `useAutoDismiss`, announced on iOS; connection banner announced on appear / change
- [x] 3.2 `LoadingRow` with specific text on changes, devices, rules, activity, conversation and prompt history
- [x] 3.3 Copy confirmation: setup guide command, Devices "Copy link", the session row's Copy path
- [x] 3.4 Strings in en-US, pt-BR and es-ES (parity tests green); unused keys removed

## 4. Verification

- [x] 4.1 `pnpm turbo run typecheck test` (without the Go relay), Biome with `--error-on-warnings`, `npx expo export --platform ios`
- [x] 4.2 No `Alert.alert` left that only informs or only reports a failure (grep reviewed)
