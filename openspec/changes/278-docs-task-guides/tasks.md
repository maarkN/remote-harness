## 1. Sidebar groups

- [ ] 1.1 `DOC_GROUPS` in `src/docs/content.ts` (start, guides, reference) with `DOC_SLUGS` derived from it, so the order and the groups cannot diverge. Test: every slug is in exactly one group, and the existing pages keep their order
- [ ] 1.2 Group labels in the three catalogs (`docs.groups`), the grouped sidebar in `src/docs/page.ts` and its styles in `src/styles.ts`. Test: the three labels show in each language, the current page is still marked, and previous / next cross the group borders

## 2. Guides

- [ ] 2.1 `claude-code-on-your-phone.md` in en-US, then pt-BR and es-ES. Check it by following it on a computer without the daemon: install, pair, open a session with the alias
- [ ] 2.2 `claude-code-permissions-on-your-phone.md` in the three languages, with the paragraph on the other agents. Check each statement against "Permissions", "Notifications and mute", "Live status", "Widgets" and "Hands-free" of the using-the-app page, and against each agent's section of the daemon page
- [ ] 2.3 `codex-on-your-phone.md` in the three languages: the one profile entry, `remote-harness install`, trusting the hooks in Codex, then what works and what differs. Check each statement against "Codex profiles" of the daemon page
- [ ] 2.4 Register the three slugs in the Guides group and list them in the docs overview (`index.md`, three languages). Tests: each language's overview links its three guides, and every guide's title and description name its agent (Claude Code, or Codex) in the three languages
- [ ] 2.5 The lead of the landing's "Docs & FAQ" section (`faq.lead` in the three catalogs) links the Claude Code guide and the permission requests guide of its language. Test: the three landings contain both links, and the catalog shape test stays green
- [ ] 2.6 Read each guide against the sections it links once more: it shows only the commands and entries its task needs, every alternative, further option and limit is linked, and nothing contradicts the linked section

## 3. Verify

- [ ] 3.1 Web tests (every page in every language renders; every internal link and anchor resolves; the sitemap lists the nine new URLs, with their `lastmod` once change 276 is in), typecheck and Biome green; `openspec validate 278-docs-task-guides --strict`
- [ ] 3.2 After merging and `make deploy-web`: open one guide in each language on the deployed site and check the sidebar groups on a phone-width window
