## 1. Logic and state

- [x] 1.1 `core/layout/panes.ts`: `paneShown`, `togglePane`, `revealPane` with tests
- [x] 1.2 `core/layout/panes-store.ts`: hidden list / inspector, persisted in SecureStore, restored at start

## 2. Shell

- [x] 2.1 Sidebar button (`PanelLeft`, show/hide label) at the leading edge of the list and the conversation on every regular width (replaces ☰ and, beside the list, the back button)
- [x] 2.2 `MasterDetailLayout`: the hidden list stays mounted with `display: none` and out of VoiceOver; the inline inspector follows `inspectorOpen`
- [x] 2.3 Inspector: header button on two and three columns (`toggleInspector(mode)`), hide button in the inline pane, ⌘T reveals it
- [x] 2.4 ⌃⌘S and ⌥⌘I, listed in the ⌘/ sheet; the hidden list ignores the arrow keys
- [x] 2.5 Labels in en-US, pt-BR and es-ES

## 3. Verification

- [x] 3.1 `pnpm turbo run typecheck test` (without the Go relay), Biome with `--error-on-warnings`, `npx expo export --platform ios`, React Compiler report (no new skipped function)
- [x] 3.2 PR test plan lists the iPad checks (landscape 1180 and 1000, portrait, persistence, shortcuts)
