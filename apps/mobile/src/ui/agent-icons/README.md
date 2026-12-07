# Agent & provider icons

Every icon here is a **neutral placeholder**, not a company's mark: three crossing strokes for
Claude Code (`ClaudeIcon`, the same glyph as the README banner's Claude chip), a diamond for Codex,
a rounded square for Gemini CLI, a triangle for Kimi, a hexagon for Qwen and an outlined fork for
OpenRouter. They are not Anthropic's, OpenAI's, Google's, Moonshot's, Alibaba's or OpenRouter's
actual marks. The agent's fixed color and its name identify it.

The app once drew Claude Code's spark from lobe-icons. App Review guideline 5.2.1 forbids
"protected third-party material such as trademarks … without permission", so it was replaced (#723).
`agent-icons.test.ts` fails if this folder or the Live Activity badges of `scripts/icons.mts` draw
any mark the landing draws (`apps/web/src/agent-marks.ts`).

`scripts/icons.mts` draws the same placeholders on the Live Activity badges
(`assets/live-activity/agent-<id>.png`); after changing one here, change it there and run
`pnpm --filter @remote-harness/mobile icons`.

## Replacing a placeholder with the real mark

Only with the company's written permission, which App Review may ask to see (guideline 5.2.2:
"Authorization must be provided upon request"). Then, for that company:

1. Get the current brand/logo guidelines and an official SVG or vector source directly from that
   company (their brand page, press kit, or developer docs).
2. Confirm nominative use (identifying a compatible tool, no implied endorsement) is allowed, and
   note any restriction on modifying the mark (most require it to stay unmodified except for a
   monochrome recolor).
3. Replace only that id's component file, keeping its exported name and the `{ size, color }` props
   (`AgentIconProps` in `types.ts`) so every caller (`AgentBadge`, `ProviderChip`) needs no changes,
   and the matching badge in `scripts/icons.mts`.
4. Record the asset's source, its terms and the permission in this file, and relax the test for that
   one mark.
5. If a company's guidelines forbid the use needed here, leave that one id's placeholder in place —
   `agentIconFor` and the fallback to the two-letter code/text-only chip keep working either way.
