## Why

Visitors ask how Remote Harness differs from what they already have, and neither the site nor the README answers (#743). The README's "Why" lists what "the remote options that come with the tools" lack without naming them, the landing FAQ has no such question, and someone looking for an alternative to another tool finds no page of ours.

The comparison people make first is with Remote Control, built into Claude Code. Its documentation, read on 2026-12-10 (https://code.claude.com/docs/en/remote-control), states what sets the two apart: it is "available on Pro, Max, Ultra, Team, and Enterprise plans. API keys are not supported"; "All traffic travels through the Anthropic API over TLS"; and it is "not available" when `ANTHROPIC_BASE_URL` points at a host other than `api.anthropic.com`, which is how an OpenRouter profile runs (`apps/daemon/src/features/providers/openrouter.ts`).

## What Changes

- New docs page "How it compares" (`/docs/compare/`) in en-US, pt-BR and es-ES, right after the overview:
  - one table with Remote Harness next to Remote Control and to an SSH client with tmux. Four rows are always there: the agents each one drives, the account it needs, what carries the session and who can read it, and notifications. Three more (what the phone shows, several profiles and computers, price and license) are there only while each statement they make about Remote Control has a source;
  - a section on the other apps for coding agents on the phone, as a group: what to check when choosing one (where the session runs, who can read it, the account, the agents), with no feature table of them;
  - "When another option fits better": one paragraph for Remote Control and one for plain SSH;
  - a link next to every statement about another product, and the date those sources were read.
- The landing FAQ gets "How is it different from Claude Code's Remote Control?" as its third item, answered in two sentences that link the page, in the three catalogs.
- `README.md` and `README.pt-BR.md` get a short "How it compares" section: a table of at most four rows taken from the page, and the link to it.
- The docs overview lists the page.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `web-docs`: "Documentation pages" (the comparison page joins the pages, after the overview) and a new "Comparison page" requirement.

## Impact

- `apps/web/content/<locale>/compare.md` (new) and `index.md`; `apps/web/src/docs/content.ts`; the FAQ in `apps/web/src/i18n/{en-US,pt-BR,es-ES}.ts`; `README.md`, `README.pt-BR.md`; tests in `apps/web/test/docs.test.ts` and `test/landing.test.ts`.
- No daemon, protocol or app change. Deploy with `make deploy-web` after merging.
- Upkeep: the page states facts about a product that changes. It shows the date its sources were read, and the page, the FAQ answer and the README table have to be reread together when Remote Control changes.
