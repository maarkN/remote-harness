## Why

The docs are organized by component (the app, the daemon, cloud server), so no page answers a task in the words people type (#744). In four web searches on 2026-12-10 for controlling Claude Code from a phone (one engine, about 70 links: indicative only), the results were how-to articles (dev.to 14 links, Medium 3), Anthropic's documentation (10) and App Store listings (15); 6 were repositories and none was a page of ours. Our closest page is "Getting started", whose title and description name no agent, and what differs per agent sits inside "The daemon" as "Codex profiles", "Gemini CLI profiles", "Kimi CLI profiles" and "Qwen Code profiles".

## What Changes

- A "Guides" group in the docs, between "Using the app" and "The daemon", with three task pages in en-US, pt-BR and es-ES:
  - "Use Claude Code from your phone" (`/docs/claude-code-on-your-phone/`);
  - "Approve Claude Code permission requests from your phone" (`/docs/claude-code-permissions-on-your-phone/`);
  - "Use Codex CLI from your phone" (`/docs/codex-on-your-phone/`).
- Each guide starts from the task and takes the reader to its end on one page: it shows the few commands the task needs, and links the section of the docs that documents every alternative, further option and limit instead of repeating it.
- The sidebar shows the pages under three translated labels (Start, Guides, Reference); previous / next keep walking every page in order.
- In a window of 760 px or less, where the sidebar sits above the text, the list of pages starts closed under a "Pages" control, so a guide opened on a phone shows its title first.
- The docs overview lists the guides, and the lead of the landing's "Docs & FAQ" section links the first two.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `web-docs`: "Documentation pages" (the sidebar groups and the three guides in the page order) and a new "Task guides" requirement.

## Impact

- `apps/web/content/<locale>/{claude-code-on-your-phone,claude-code-permissions-on-your-phone,codex-on-your-phone}.md` (new) and `index.md`; `apps/web/src/docs/content.ts` (groups), `src/docs/page.ts` (grouped sidebar) and `src/styles.ts`; the `docs` labels and the FAQ lead in the three catalogs; tests in `apps/web/test/docs.test.ts` and `test/landing.test.ts`.
- Builds on change 277 (the comparison page): the page order in this delta already includes it, so 277 lands first.
- No daemon, protocol or app change. Deploy with `make deploy-web` after merging.
