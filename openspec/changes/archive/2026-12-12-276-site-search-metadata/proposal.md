## Why

The site is what search engines and chat apps read about Remote Harness, and it leaves out what they use (#741). On the deployed site on 2026-12-11: the landing title names no agent, while Claude Code and Codex are each named by 19 of the 20 closest repositories on GitHub (18 name both); link previews declare an image without its size or alternative text; the language alternates are labelled for one country each (`en-US`, `pt-BR`, `es-ES`) although the server gives each language to every speaker of it; no page carries structured data; and the sitemap has no dates. The quotes that decide each point are in design.md; the full notes are local (`.annotations/seo/site-sources-research.md`, not in the repository).

## What Changes

- **Landing title and description** in en-US, pt-BR and es-ES: the title names Remote Harness, Claude Code and Codex within 60 characters ("Remote Harness: Claude Code and Codex from your phone"), and the description fits in 160. Today they have 67 to 71 and 230 to 265 characters.
- **Link previews**: `og:image:width`, `og:image:height`, `og:image:type` and a translated `og:image:alt` on every public page (the landing, the docs, the install page and the 404).
- **Language alternates** labelled by language alone: `en`, `pt` and `es`, plus `x-default`.
- **Structured data**: the site name as `WebSite` on the landing, and a `BreadcrumbList` (the site, the documentation, the page) on every docs page.
- **Sitemap**: a `lastmod` for each URL, the time of the last commit that changed the page's source, left out when the build cannot know it (no history, or a source with uncommitted changes).

Not in this change, and why:

- `SoftwareApplication` data: Google requires a rating or a review for it, and there is none to show.
- `FAQPage` data: the FAQ rich result stopped appearing in Google on 2026-05-07.
- `/llms.txt`: Google says its Search "ignores" such files, the proposal changed twice in 2026, and the docs already list their pages in plain HTML (the overview and the sidebar).
- Language alternates in the sitemap and `twitter:image:alt`: the head tags and `og:image:alt` already cover them.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `web-landing`: "Discoverability" (limits for the landing title and description, the image's size and alternative text, sitemap dates), "Language negotiation" (alternates labelled by language) and a new "Structured data" requirement.

## Impact

- `apps/web`: `src/landing.ts` (`pageHead` and the landing), `src/docs/page.ts`, `src/html.ts`, `src/site.ts` (the sitemap), `src/app.ts` and `src/main.ts` (the page dates reach the sitemap through the app's dependencies), `src/modules.d.ts`, a new module that works out the page dates with its test, `vite.config.ts` (it runs that module at build time), the `meta` texts of the three catalogs, and the tests in `test/landing.test.ts`, `test/docs.test.ts` and `test/server.test.ts`. `CONTRIBUTING.md` (Website) says what the dates need from a deploy.
- No daemon, protocol or app change, and no new dependency. Deploy with `make deploy-web` after merging.
- Search results change only as the engines crawl the site again, and the effect can be read only after the Search Console issue (#742) is done.
