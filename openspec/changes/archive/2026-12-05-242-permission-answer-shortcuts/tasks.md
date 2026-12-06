## 1. Answer keys

- [x] 1.1 `features/shortcuts/logic.ts`: one table of the answer shortcuts (⌘⇧Y allow, ⌘⇧N deny) with their glyphs, and a list of the standard system shortcuts on letters they must not take; `logic.test.ts` checks the mapping, that ⌘A / ⌘D are not in it and that no entry is a standard shortcut
- [x] 1.2 `use-session-shortcuts.ts` registers allow / deny from that table (⌘ + Shift), no longer ⌘A / ⌘D, still ignored while typing; doc comment updated

## 2. Sheet, hints and labels

- [x] 2.1 The ⌘/ sheet entry and the composer hints row (`keyboard-hints.ts`) show the keys from the table; `logic.test.ts` and `keyboard-hints.test.ts` updated
- [x] 2.2 `shortcuts.answer` and `keys.answer` reviewed in en-US, pt-BR and es-ES (the i18n parity tests pass)
- [x] 2.3 Tablet prototypes in `docs/design/identity/` show ⌘⇧N on Deny and ⌘⇧Y on Allow

## 3. Verification

- [x] 3.1 `pnpm turbo run typecheck test` (without the Go relay), Biome with `--error-on-warnings` and `npx expo export --platform ios` are green
