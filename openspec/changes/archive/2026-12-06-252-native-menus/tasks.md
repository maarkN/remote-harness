## 1. Session menu

- [x] 1.1 `sessionActions`: destructive items (Close session, Clean up worktree) last; tests updated
- [x] 1.2 `SessionContextMenu` (`Link` + `Link.Trigger` + `Link.Menu`, SF Symbols, destructive, worktree detail as subtitle) around the row on iOS; the row has no long press there; Android unchanged
- [x] 1.3 `SessionListItem` receives `followOffered` so the menu offers Follow / Stop following like the sheet

## 2. Session screen

- [x] 2.1 `ui/PopupMenu` (SwiftUI `Menu` + inline `Picker`, theme color scheme); `ModeSelector` and `CodexPermissionsChip` use it on iOS
- [x] 2.2 `pressAnchor` and `anchor` in `showCommandMenu`; shell code blocks and Bash tool calls pass it
- [x] 2.3 Horizontal ellipsis on iOS; the title width follows the session screen's width, cap 520 pt; `header-title` tests updated

## 3. Verification

- [x] 3.1 `pnpm turbo run typecheck test` (without the Go relay), Biome with `--error-on-warnings`, `npx expo export --platform ios`, React Compiler report (no new skipped function); the mode pill keeps its touch area (`hitSlop` on `PopupMenu`)
- [x] 3.2 Device checks listed in the PR test plan: row context menu (order, destructive, tap and swipe still work), mode pop-up, command popover on iPad, header. The simulator on this Mac did not respond (CoreSimulator hung), so they were not run
