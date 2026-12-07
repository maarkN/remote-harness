## 1. Copy

- [x] 1.1 Catalog test: a text naming Android, Google Play, Play Store or Google Assistant fails unless its key is listed as Android-only (fails first on `shortcuts.hint` and `liveStatus.hint`)
- [x] 1.2 `shortcuts.hint` without Android and a new `shortcuts.hintAndroid`, in en-US, pt-BR and es-ES; `KeyboardShortcutsSheet` picks `hintAndroid` on Android; the test passes
- [x] 1.3 Delete the unused `liveStatus.hint` from the three catalogs (no caller: `grep -rn "liveStatus.hint" apps/mobile` finds only the catalogs); parity test green

## 2. Verification

- [x] 2.1 `pnpm turbo run typecheck test --filter='!@remote-harness/relay'`, `pnpm biome check --error-on-warnings .` and `npx expo export --platform ios` (in `apps/mobile`) pass
