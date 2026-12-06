## 1. Scale and large text mode

- [x] 1.1 `tokens.ts`: `fontSize` becomes `xs 12 / sm 13 / md 16 / lg 18 / xl 22 / xxl 28`; a test pins the scale (no size under 12, body 16)
- [x] 1.2 `core/theme/text-scale.ts` (`LARGE_TEXT_SCALE`, `CHROME_MAX_FONT_SCALE`, `isLargeText`, `lineLimit`) with tests at the threshold, below it and for an absent limit
- [x] 1.3 Theme store `largeText` + `setFontScale`, mirrored by `ThemeProvider` from `useWindowDimensions().fontScale`; `useLargeText()` exported from `core/theme`

## 2. Shared components

- [x] 2.1 `Text` relaxes `numberOfLines` with `lineLimit` in large text mode; `chrome` (capped at 150 %, keeps its line limit) and `fixedLines` (keeps its line limit)
- [x] 2.2 `Button`'s label shrinks and centers so it wraps inside the button
- [x] 2.3 Navigation title uses `fontSize.md`; Markdown line height 24, hands-free transcript 27

## 3. Screens

- [x] 3.1 Session list title row: `minHeight: 44`; in large text mode the header and the waiting strip are the list's header and the header does not collapse
- [x] 3.2 `SessionRow`: in large text mode the time and the folder · branch · worktree · shared-checkout items stack, one per line
- [x] 3.3 `PermissionCard` and `WaitingStrip`: in large text mode the answer buttons stack vertically at full width; the strip's counter and time move under its title, and its profile under the session title
- [x] 3.4 `KeyBar` and `KeyboardToolbar`: `minHeight` instead of `height`, keys and triggers as `chrome`, trigger 32 pt so the bar keeps 40 pt in both states
- [x] 3.5 Session screen: the title in the navigation bar (and the iPad list title) as `chrome`; in large text mode the details wrap and the mode selector takes the next line
- [x] 3.6 Conversation: in large text mode the session details scroll within 25 % of the window and the footer within 40 %; `composerHeight` takes `fontScale` (tests) and the placeholder keeps one line
- [x] 3.7 Session list: a new text size (changed with the app open) draws a new list, so recycled rows don't keep the previous size's layout

## 4. Verification

- [x] 4.1 `pnpm turbo run typecheck test` (without the Go relay), Biome with `--error-on-warnings` and `npx expo export --platform ios` are green
- [x] 4.2 iOS simulator (Release build, offline demo) at the largest accessibility size: session list, conversation with a pending permission, composer and Settings
- [x] 4.3 The PR test plan lists a device pass at the largest accessibility size and a scroll performance check of the list and conversation on a device
