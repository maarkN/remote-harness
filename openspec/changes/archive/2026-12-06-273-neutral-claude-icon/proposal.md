## Why

The app draws Claude Code's badge with Anthropic's spark, taken from lobe-icons (`src/ui/agent-icons/paths.ts`), and the same path renders the Live Activity badge `assets/live-activity/agent-claude.png`. We have no permission from Anthropic. App Review guideline 5.2.1: "Don’t use protected third-party material such as trademarks, copyrighted works, or patented ideas in your app without permission", and the 2.1 request on the first App Store submission asks for authorization for protected third-party material (#723, part of #640). Every other agent and provider already uses a neutral placeholder.

## What Changes

- Claude Code's icon becomes a neutral placeholder: three crossing strokes, the glyph the README banner already draws for its Claude chip. The agent color (`#D97757`) and the name keep Claude Code recognizable.
- `scripts/icons.mts` draws the same placeholder for the Live Activity badge; `assets/live-activity/agent-claude.png` is regenerated.
- The test that kept the app's path equal to the landing's mark now fails if the app or the Live Activity badge draws it.
- The `agent-icons` README says every icon is a placeholder.
- Out of scope: the landing (`apps/web/src/agent-marks.ts`), which App Review does not see.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `app-shell`: "Agent colors" (Claude Code's icon is a placeholder; the Live Activity badges match the app).

## Impact

- App: `src/ui/agent-icons/` (`paths.ts`, `ClaudeIcon.tsx`, README, test), `scripts/icons.mts`, the generated `assets/live-activity/agent-claude.png`.
- The Live Activity image is copied into the widget's asset catalog at prebuild, so it changes the native build; App Review sees the change only in a new store build.
