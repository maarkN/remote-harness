## 1. Placeholder

- [x] 1.1 `agent-icons.test.ts`: the app's Claude path and the Live Activity badges never contain the landing's spark (fails first, then passes)
- [x] 1.2 `paths.ts` and `ClaudeIcon`: three crossing strokes in the 24 box, drawn in the badge color; README says every icon is a placeholder
- [x] 1.3 `scripts/icons.mts`: the Live Activity badge draws the same strokes; `pnpm --filter @remote-harness/mobile icons` regenerates `assets/live-activity/agent-claude.png`, checked by looking at the image

## 2. Verification

- [x] 2.1 `pnpm turbo run typecheck test --filter='!@remote-harness/relay'`, `pnpm biome check --error-on-warnings .` and `npx expo export --platform ios` (in `apps/mobile`) pass
