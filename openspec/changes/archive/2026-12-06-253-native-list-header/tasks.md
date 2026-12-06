## 1. iOS headers

- [x] 1.1 `stackScreenOptions`: on iOS a transparent header color (system material), the chrome material blur before iOS 26, large title style in the theme's font and text color; Android unchanged
- [x] 1.2 `majorVersion` in `core/platform` with tests
- [x] 1.3 `headerLeftAction` (native left items without the shared background on iOS); the tablet ☰ uses it

## 2. iPhone session list

- [x] 2.1 `SessionListNativeHeader`: large title, translucent bar, `Stack.SearchBar` (Cmd+K / Cmd+F focus it), filters and settings in `Stack.Toolbar placement="right"`, search slot and New session in `placement="bottom"`
- [x] 2.2 `SessionsScreen` `nativeHeader`: the list first with `contentInsetAdjustmentBehavior="automatic"`; banners, machine line, chips, waiting strip and unreachable notice in the list header; no drawn title row, search field or collapsing header; no scroll to offset 0 on filter changes
- [x] 2.3 The route uses the native header on iOS and keeps the drawn header and the FAB on Android

## 3. Verification

- [x] 3.1 `pnpm turbo run typecheck test` (without the Go relay), Biome with `--error-on-warnings`, `npx expo export --platform ios`, React Compiler report (no new skipped function)
- [x] 3.2 PR test plan lists the device checks (large title collapse, rows not hidden under the bar, bottom toolbar, search and Cmd+K, header material in dark/light themes, Android unchanged)
