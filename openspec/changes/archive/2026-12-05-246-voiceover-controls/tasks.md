## 1. Shared pieces

- [x] 1.1 `ui/Heading.tsx` and `ui/a11y.ts` (`decorative`), exported from `ui/index.ts`; the `a11y` group in en-US, pt-BR and es-ES (key names, More actions, Filters on, More options with running subagents, mode, tool states, computer with state, sidebar/inspector backdrops, file/folder, workflow phases); the i18n parity test passes

## 2. Session list

- [x] 2.1 `rowAccessibilityActions` in `features/sessions/actions.ts` with tests; `SessionRow` is a button with a selected state and exposes the actions; `SessionListItem` runs them through `onAction` and the long press
- [x] 2.2 `MachineLine`: the switcher's label says the connection state, the dot is hollow unless connected, the unreachable wrapper label is gone; counters are buttons with a selected state, an underline while active and no "·" read aloud
- [x] 2.3 Filters button says "Filters, on"; the sort chip and the worktree marker don't read their glyphs

## 3. Conversation

- [x] 3.1 `ToolCallCard`: per-state icon, header button with summary + state label and expanded state, "⎿" not read
- [x] 3.2 `Messages`: Thinking, compaction summary, tagged and unknown blocks are buttons with an expanded state; the assistant bullet is hidden
- [x] 3.3 `KeyBar` keys read `keyAccessibilityName` (tested); `PromptComposer` offers "Send now" as an action and hides ">"
- [x] 3.4 Session header: More options says the running subagents; mode pill says the current mode and is a button

## 4. Controls

- [x] 4.1 Mode options (Claude Code and Codex), always-allow scopes and the new-session profile are radios with `checked`, without "●/○" read aloud
- [x] 4.2 Labels for file/folder suggestions, the mute and new-branch switches, and the overlay sidebar and inspector backdrops
- [x] 4.3 Glyphs: connection banner "●", waiting strip and close sheet "⚠", workflow phase glyphs read as their state
- [x] 4.4 Card and sheet titles use `Heading`

## 5. Verification

- [x] 5.1 `pnpm turbo run typecheck test` (without the Go relay), Biome with `--error-on-warnings` and `npx expo export --platform ios` are green
- [x] 5.2 The PR test plan lists the VoiceOver pass on a device (session card actions, tool call states, key bar, mode sheet, headings)
