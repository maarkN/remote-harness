## Context

`DOC_SLUGS` in `apps/web/src/docs/content.ts` is one flat list: it gives the sidebar (`<ul class="docnav">` in `page.ts`), previous / next, the sitemap and the search index. Every page exists in three languages, and a test fails when a language lacks one. With the comparison page of change 277 the list has ten entries; three guides make thirteen.

The facts a guide needs already have a home: installing and pairing in "Getting started", what the phone does in "Using the app" (Permissions, Notifications and mute, Live status, Widgets, Hands-free), and what differs per agent in "The daemon" ("Codex profiles" lists "What works like Claude Code").

## Goals / Non-Goals

**Goals:**
- A page whose title is the task, for the three tasks with the clearest demand.
- No second copy of an option list, a configuration reference or a limit to keep in sync.

**Non-Goals:**
- A blog, a `/guides/` tree, dates or authors on pages.
- Guides for Gemini CLI, Kimi CLI and Qwen Code now: they wait for the search data of the Search Console issue (#742).
- Rewriting the existing pages.

## Decisions

- **Guides are docs pages.** `/docs/<slug>/` gives them the renderer, the three languages, the alternates, the sitemap, the search and the link check with no new route. A separate tree would need all of that again.
- **Three guides, each with its agent in the title.** "Use Claude Code from your phone", "Approve Claude Code permission requests from your phone" and "Use Codex CLI from your phone". The second is written for Claude Code and has one paragraph on the other agents, which ask the same way with the differences their sections list (Codex has no "Always"). Using Claude Code from the phone and answering its permission requests are the two tasks the search results had how-to articles for, with those words in their titles (https://dev.to/dspv/how-to-control-claude-code-from-your-phone-ona, https://dev.to/yuu1ch13/approve-claude-code-permission-requests-from-your-phone-47nd). Codex is named in the description or topics of 19 of the 20 closest repositories on GitHub, as often as Claude Code; Gemini in 5, Kimi in 2 and Qwen in 1 (`.annotations/seo/landscape-research.md`, section 2; local notes, not in the repository). Each further guide is three files to write and keep true, so the others wait until Search Console shows which searches reach the site.
- **A guide shows the steps of its task and links everything else.** It carries the few commands the task itself needs (the install line, the alias, the one entry a Codex profile needs) and says what the reader sees at each step, so the task ends on the page. Alternatives, further options, configuration keys and limits stay in the section of the docs that documents them (the install options, the configuration file, the permission modes), and the guide links it. Those sections remain the only place with the full lists, so a change there cannot leave a guide wrong in three languages; the commands a guide repeats are the ones the overview's quick start already repeats.
- **Sidebar groups from one constant.** `DOC_GROUPS` lists the groups (start, guides, reference) with their slugs, and `DOC_SLUGS` is derived from it, so the order and the groups cannot diverge. The labels come from the catalogs (`docs.groups`). A flat list of thirteen would mix tasks with reference, and a reader looking for a guide would have no label to find it by.
- **On a phone the list of pages starts closed.** At 760 px and below the sidebar is stacked above the text. With thirteen pages and three labels it is 627 px tall at a width of 390 px, so a guide opened on a phone showed nothing but the menu on its first screen (with the ten pages before, the title still fit). The list goes inside a `<details>` that the markup leaves open; a few lines of script close it while the window is narrow and open it again when it widens, where the summary is hidden. Without JavaScript the list is open, as it was. The search field stays outside, always visible.
- **Previous / next ignore the groups.** They keep following the page order, so reading on from "Using the app" leads into the first guide.
- **English slugs in every language**, as today (`/pt-br/docs/getting-started/`), so the alternates of a page differ only by the language prefix.

## Risks / Trade-offs

- [A guide repeats more than its task needs and drifts from the docs] → task 2.6 reads each guide against the sections it links before it ships, and the link check fails when a linked section is renamed.
- [Pages written for search engines instead of readers] → a guide has to take a reader from the task to its end by itself; a page that only restates other pages is cut. Three guides, not one per keyword.
- [Nine more files to translate] → the guides are short and hold no full list of options, which keeps a later change to one place.
