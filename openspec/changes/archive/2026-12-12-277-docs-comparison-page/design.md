## Context

The docs are Markdown pages registered in `apps/web/src/docs/content.ts` (`DOC_SLUGS` gives the sidebar order, previous / next, the sitemap and the search index). GFM tables render and are styled (`.docs article table` in `styles.ts`; `daemon.md` and `cloud-server.md` use them). The landing FAQ is a list in the three catalogs, rendered by `faq()` in `landing.ts`: the first item is shown open, and the landing tests read the second by position ("Which agents are supported?").

What we know about the alternatives, as of 2026-12-10:

- Remote Control has one official page, https://code.claude.com/docs/en/remote-control. It says who can use it (claude.ai plans, no API keys, not with Bedrock or a custom `ANTHROPIC_BASE_URL`), what carries the traffic (the Anthropic API over TLS), that the local process must keep running, and that push has two on/off switches and "no per-event configuration". It does not say how it handles several profiles on one computer, and it names no license.
- An SSH client with tmux is not a product: what it needs (a reachable computer, so a VPN or a forwarded port away from home) does not change.
- Of the 20 closest repositories on GitHub, 13 link an App Store app and 18 had a push in the previous three days (`.annotations/seo/landscape-research.md`, section 2.2; local notes, not in the repository). They change every week.

## Sources read for the page

https://code.claude.com/docs/en/remote-control, read again on 2026-12-12 (task 1.1). The sentence behind each statement the page makes about Remote Control, by the section the page links:

- **Agents** (overview, `#requirements`). "Remote Control is a Claude Code feature." "Remote Control connects claude.ai/code or the Claude app for iOS and Android to a Claude Code session running on your machine." "API endpoint: not available in any of these configurations: You use Amazon Bedrock, Google Cloud's Agent Platform, or Microsoft Foundry. You point `ANTHROPIC_BASE_URL` at a host other than `api.anthropic.com`, such as an LLM gateway or proxy."
- **Account** (`#requirements`). "Subscription: available on Pro, Max, Ultra, Team, and Enterprise plans. API keys are not supported." "Authentication: run `claude` and use `/login` to sign in through claude.ai if you haven't already."
- **What carries the session** (`#connection-and-security`). "All traffic travels through the Anthropic API over TLS, the same transport security as any Claude Code session." "While Remote Control is connected, the session transcript, including your messages, Claude's responses, and tool activity, is stored on Anthropic servers."
- **Notifications** (`#mobile-push-notifications`). "A push can arrive when a long-running task finishes or when Claude needs a decision from you. […] Beyond the two on/off toggles below, there is no per-event configuration." Its first step is "Install the Claude mobile app".
- **On the phone** (`#connect-from-another-device`, `#what-connected-devices-see`). "Open claude.ai/code or the Claude app and find the session by name in the session list." "A connected device shows the conversation in your terminal as it happens." "Diff of your changes: when the session's directory is in a git repository, a connected device's diff pane shows your changes."
- **The computer stays on** (overview). "The web and mobile interfaces are a window into that local session, so your computer has to stay on and the `claude` process has to keep running."
- **When it fits better** (`#start-a-remote-control-session`). "If you're already in a Claude Code session and want to continue it remotely, use the `/remote-control` (or `/rc`) command".

The page has no word about several profiles on one computer, a license or a price, so the table has neither of those two rows; what Remote Harness does there is in the text under the table. The "On the phone" row is in, since both of its statements have a sentence above. Each anchor the page links was found as an `id` in the HTML of the page on the same day.

## Goals / Non-Goals

**Goals:**
- One page that answers "why not what I already have?" with statements a reader can check.
- The same answer, shorter, where people first look: the landing FAQ and the README.

**Non-Goals:**
- A feature table of the other apps, or a ranking of any kind.
- A page per competitor ("Remote Harness vs X").
- Changing the landing's sections or the README's outline beyond one FAQ item and one short section.

## Decisions

- **A docs page, not a landing section.** A page has its own URL, title and description, so a search for an alternative to Remote Control can land on it, and it gets the sidebar, the sitemap, the language alternates and the link check with no new code. The landing keeps its section order and gains one FAQ item that links the page, and only the page: a landing test allows no link to another site, so the sources stay on the docs page.
- **Right after the overview.** It is what a reader settles before installing. At the end of the sidebar it would sit after "Contributing", where nobody deciding whether to install looks.
- **Two named alternatives: Remote Control and SSH with tmux.** They are what a Claude Code user already has, and both can be described from stable ground: one official documentation page, and how SSH works. The other apps are described as a group, by the questions that separate them (where the session runs, who can read it, which account, which agents). Naming them one by one would need a statement per app that is true next month; the owner can still decide to name some (task 1.4), under the same sourcing rule.
- **Four rows are required, three depend on a source.** The agents, the account, what carries the session and notifications each have a sentence in Remote Control's documentation today. What the phone shows, several profiles and computers, and price and license are worth a row only if the Remote Control cell can be sourced; a row whose cell would be a guess stays out, and the Remote Harness side of it goes to the text below the table.
- **Every statement about another product links its source, and the page shows the date the sources were read.** A reader can check each one, and a stale one is visibly old. The SSH column needs no link: it says how SSH and tmux work. A test compares the external links of the three languages, each with the number of times it appears, and the date, written as `YYYY-MM-DD` in the three pages, so a translation cannot drop a source from one row or keep an older date.
- **The FAQ answer and the README table are summaries of the page.** They say about Remote Control only what the table says, and they are reread whenever the page's sources are. The FAQ item goes third, after "Which agents are supported?", so the first item stays the one shown open and the tests that read the second keep reading the same answer.
- **"When another option fits better" is part of the page.** Remote Control is the simpler choice for someone who only runs Claude Code on a claude.ai plan and wants nothing installed on the computer; plain SSH is enough for someone who wants a terminal and already has a VPN. Saying so is what makes the rest credible.
- **The README carries a table of at most four rows and the link.** The README is what a visitor of the repository reads first; the page keeps the full table, so the two cannot drift on the details.

## Risks / Trade-offs

- [A statement about Remote Control goes stale] → the page shows the date its sources were read, and task 1.1 rereads them before writing. Nothing automatic can check another product's documentation, so the upkeep is by hand, for the page, the FAQ answer and the README table together.
- [The page reads as an attack on another product] → statements only, each with its source, no adjectives about the other side, and the "fits better" section. The footer already carries the trademark and non-affiliation notice.
- [Three more pages to translate and keep true] → the table has few rows and the text is short; the link and date test catches a translation that loses a source or keeps an old date.
