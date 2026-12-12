## 1. Content

- [x] 1.1 Reread https://code.claude.com/docs/en/remote-control and write down, with the date, the sentence behind each statement the table makes about Remote Control. The four required rows (agents, account, what carries the session, notifications) need one each; an optional row without one stays out. If a required row has lost its source, stop and revise this change's spec before writing the page. The notes become the page's list of sources
- [x] 1.2 `compare.md` in en-US: the table (Remote Harness, Remote Control, SSH with tmux), the other apps as a group, "When another option fits better", the sources and the date they were read as `YYYY-MM-DD`. Verify by reading every row of the Remote Harness column against the docs pages it summarises
- [x] 1.3 The same page in pt-BR and es-ES, with the same links and the same date; compare the three tables row by row
- [x] 1.4 The owner reads every statement about another product against its source and decides whether any other app is named; record the answer in the pull request. Answer on 2026-12-12, before the page was written: publish it, and no other app is named. The statements were then checked against the page as read that day (the sentences are in design.md), and the pull request lists them for the owner

## 2. Site and READMEs

- [x] 2.1 Register `compare` after `index` in `src/docs/content.ts` (the imports, `DOC_SLUGS`, `DOCS`), so the sidebar, the sitemap and the search index show it. The registry test ("every language has every page") now covers the three files. Update the previous / next test in `test/docs.test.ts`: the overview's next page is the comparison page, whose next page is getting started
- [x] 2.2 List the page in the docs overview (`index.md`, three languages). Test: each language's overview links its own comparison page
- [x] 2.3 FAQ item "How is it different from Claude Code's Remote Control?" as the third item of the three catalogs. The answer links only the comparison page of its language (the landing test allows no link to another site) and says about Remote Control only what the page says. Test: each landing links its language's comparison page; the catalog shape test and the tests that read the first two items stay green
- [x] 2.4 "How it compares" section in `README.md` and `README.pt-BR.md`: a table of at most four rows taken from the page, and the link to `/docs/compare/` (`/pt-br/docs/compare/` in the Portuguese one). Compare each row with the page; the route test covers the two paths

## 3. Verify

- [x] 3.1 New test in `test/docs.test.ts`: the external links of `compare.md`, each with the number of times it appears, are the same in the three languages, and the three pages show the same `YYYY-MM-DD` date for their sources. Remove one link from the Portuguese page to see it fail, then restore it
- [x] 3.2 Web tests (every page in every language renders; every internal link and anchor resolves; the sitemap lists the three new URLs, with their `lastmod` once change 276 is in), typecheck and Biome green; `openspec validate 277-docs-comparison-page --strict`
- [ ] 3.3 Pending, after the owner runs `make deploy-web`: open `/en/docs/compare/`, `/pt-br/docs/compare/` and `/es/docs/compare/` on the deployed site, the FAQ item on the three landings, and the link of each README
