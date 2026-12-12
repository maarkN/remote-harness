## 1. Title, description and link previews

- [x] 1.1 New `meta.title` and `meta.description` in the three catalogs (the three titles and three descriptions in design.md, or the owner's wording within the limits). Test: each title names Remote Harness, Claude Code and Codex in at most 60 characters, and each description has at most 160
- [x] 1.2 `meta.imageAlt` in the three catalogs, and `og:image:width`, `og:image:height`, `og:image:type` and `og:image:alt` in `pageHead`. Test: the four tags are in the head of the landing, a docs page, the install page and the 404, with the alternative text of the page's language, and no `twitter:image:alt` is added
- [x] 1.3 Test that reads the width and height from the header of `docs/brand/og.png` and compares them with the declared ones; see it fail with a wrong constant, then put the constant back

## 2. Language alternates

- [x] 2.1 `pageHead` labels the alternates `en`, `pt` and `es`; `<html lang>`, `og:locale` and the switcher keep the full tags. Update the two assertions that expect `hreflang="pt-BR"` and `hreflang="es-ES"` on a `<link>` (`test/landing.test.ts`, `test/docs.test.ts`), and assert that no `<link rel="alternate">` of the landing, a docs page or the install page carries a region

## 3. Structured data

- [x] 3.1 A helper in `src/html.ts` that writes an object as one `<script type="application/ld+json">` with `<` escaped. Test: a value containing `</script>` leaves one script element whose text parses back to the same object
- [x] 3.2 `WebSite` (name and URL) in the landing at `/` and at the three language paths. Test: each of the four parses to the same item
- [x] 3.3 `BreadcrumbList` in every docs page: "Remote Harness" with the language's landing URL, the overview's title with its URL, and the page title without a URL; two items on the overview; the same list when the page is rendered for a negotiated address or for `/privacy`. Assert it inside the existing per-page case of `test/docs.test.ts` (one case per page, so no new case renders every page at once), plus `/pt-br/docs/daemon/` by value: "Remote Harness", "Documentação", "O daemon"
- [x] 3.4 Page-level test with a small registry (as the fallback test in `test/docs.test.ts` does): a page whose title contains `</script>` renders one JSON-LD block that parses, and the title shows as text
- [x] 3.5 Assert, in the same per-page case and in the landing, install and 404 tests, that the structured data has no `aggregateRating`, `review` or `offers`

## 4. Sitemap dates

- [x] 4.1 `sitemapXml` takes a map from URL path to date and writes `<lastmod>` for the paths it has. Tests with fixed dates: one page with a date, one without, and no map at all (today's output)
- [x] 4.2 A module without side effects that takes a function running git and returns the map: it reads `content/<locale>/` for the docs pages, takes the committer date in strict ISO 8601 of the last commit of each source (a docs file; `landing.ts` and the catalog for a language's landing; the latest of the three for `/`), gives no date to a source with uncommitted changes, and returns an empty map when git fails or the checkout is shallow. Tests with a fake git for each of those cases, and one that compares the URLs it produces with the ones `sitemapXml` lists
- [x] 4.3 `vite.config.ts` calls the module with the real git and defines the map for the bundle; `main.ts` reads the constant (declared in `src/modules.d.ts`) and passes it to `createApp`, which hands it to `sitemapXml`. Test: `createApp` with a fixed map answers `/sitemap.xml` with those dates, and without a map as today. Verify with `pnpm --filter @remote-harness/web build` and a request to `/sitemap.xml` of `dist/server.js`: every URL has a date, and it matches `git log -1 --format=%cI` of its file
- [x] 4.4 `CONTRIBUTING.md` → Website says where the dates come from and what a deploy needs for them (a full clone, the pages committed)

## 5. Verify

- [x] 5.1 Web tests, typecheck and Biome green (`pnpm turbo run typecheck test --filter=@remote-harness/web` and `pnpm biome check --error-on-warnings .`); `openspec validate 276-site-search-metadata --strict`
- [ ] 5.2 Pending, after the owner runs `make deploy-web`: read the head of `/en/` and `/es/docs/daemon/` and `/sitemap.xml` on the deployed site, run Google's Rich Results Test on `/en/docs/daemon/` (breadcrumb accepted) and paste `https://remoteharness.app/pt-br/` in a chat app (new title, image and Portuguese text)
