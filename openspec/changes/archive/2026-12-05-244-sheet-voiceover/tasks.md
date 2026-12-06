## 1. Shared frame

- [x] 1.1 `ui/SheetFrame.tsx` (sibling backdrop with `accessible={false}` / `importantForAccessibility="no"`, sheet `View` with `accessibilityViewIsModal` and `onAccessibilityEscape`), exported from `ui/index.ts`; `ui/Sheet.tsx` uses it; typecheck passes

## 2. Guard

- [x] 2.1 `ui/sheet-backdrop.test.ts`: brace-aware scanner with fixture tests (nested backdrop, first child of `Modal`, self-closing sibling allowed, arrow functions in props) and a scan of `src/**/*.tsx`; it fails on the current sources and lists the 23 places

## 3. Sheets

- [x] 3.1 Settings: `AppearanceCard`, `MachineCard`, `ProfilesCard`, `AppIconCard`, `DevicesCard` (rename and add device), `NotificationsCard`, `ComputersCard` use `SheetFrame`
- [x] 3.2 Sessions: `SessionActionsSheet`, `SessionFiltersSheet`, `ComputerSwitcherSheet`, `CloseSessionSheet` (no `onClose` while busy) use `SheetFrame`
- [x] 3.3 `ModeSelector` (Claude Code and Codex pickers), `KeyboardShortcutsSheet`, `SubagentsSheet`, `StatusSheet`, `ModelPickerSheet`, `DirectoryPickerSheet`, `RecentFoldersSheet`, `QueueCard`, `PromptHistorySheet`, `LinkSheet` use `SheetFrame`; the guard test passes

## 4. Verification

- [x] 4.1 `pnpm turbo run typecheck test` (without the Go relay), Biome with `--error-on-warnings` and `npx expo export --platform ios` are green
- [x] 4.2 The PR test plan lists the VoiceOver pass (device or Accessibility Inspector): each sheet's rows and buttons are reachable and the sheet closes only from its controls or the escape gesture
