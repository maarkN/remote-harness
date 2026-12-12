## ADDED Requirements

### Requirement: Structured data
The landing SHALL embed, at `/` and at each language path, the same JSON-LD `WebSite` item with the site's name (`Remote Harness`) and its home URL (`https://remoteharness.app/`). Every documentation page SHALL embed a JSON-LD `BreadcrumbList` whose items are, in order, the landing in the page's language, the documentation overview and the page itself, each with its position and a name the page shows at any width: the site's name, the overview's title and the page's title. The first two items SHALL carry their absolute URLs under the page's language path, also when the page is served at a negotiated address or at `/privacy`; the last item carries no URL, so the page's own address stands for it. On the overview the list has two items. Structured data MUST only state what the page shows: no page SHALL declare a rating, a review or an offer. The JSON MUST be written so that no text of a page can end the script element that holds it.

#### Scenario: Site name
- **WHEN** a search engine reads the structured data of `https://remoteharness.app/`
- **THEN** it finds one `WebSite` item named Remote Harness with the URL `https://remoteharness.app/`, whatever language the page was negotiated in

#### Scenario: Docs breadcrumb
- **WHEN** a search engine reads `/pt-br/docs/daemon/`
- **THEN** the breadcrumb lists "Remote Harness" with `https://remoteharness.app/pt-br/`, "Documentação" with `https://remoteharness.app/pt-br/docs/` and "O daemon" without a URL, at positions 1, 2 and 3

#### Scenario: Negotiated address
- **WHEN** a browser that prefers Portuguese opens `/docs/daemon/`
- **THEN** the breadcrumb is the one of `/pt-br/docs/daemon/`

#### Scenario: No rating
- **WHEN** the landing, a documentation page, the install page or the 404 page is rendered
- **THEN** its structured data, if any, has no rating, review or offer

#### Scenario: Text that looks like markup
- **WHEN** a documentation page's title contains `</script>`
- **THEN** the page still holds one well-formed JSON-LD block, and the title shows as text

## MODIFIED Requirements

### Requirement: Language negotiation
The Worker SHALL render the page in pt-BR, en-US or es-ES. `/` SHALL pick the language from `Accept-Language` (q-values honoured; `pt*` → pt-BR, `es*` → es-ES, anything else → en-US) and answer with `Content-Language` and `Vary: Accept-Language`; `/en/`, `/pt-br/` and `/es/` SHALL always answer their language. Every page SHALL carry a language switcher linking to the three paths, `rel="alternate" hreflang` links for the three, labelled by language alone (`en`, `pt`, `es`) so that they name the same visitors the negotiation serves, plus `x-default` pointing at `/`, and a canonical link. The three catalogs MUST have the same keys.

#### Scenario: Portuguese browser
- **WHEN** a browser sends `Accept-Language: pt-BR,pt;q=0.9,en;q=0.8` to `/`
- **THEN** the page comes in pt-BR with `Content-Language: pt-BR`

#### Scenario: Explicit path
- **WHEN** the same browser opens `/es/`
- **THEN** the page comes in es-ES

#### Scenario: Unknown language
- **WHEN** a browser sends `Accept-Language: fr`
- **THEN** the page comes in en-US

#### Scenario: Spanish speaker outside Spain
- **WHEN** a search engine looks for the page of a visitor whose language is Spanish of any region
- **THEN** the alternate labelled `es` gives it the Spanish page: `/es/` for the landing, and the page's own Spanish address for a documentation page

### Requirement: Discoverability
Each page SHALL have a translated `<title>` and meta description, Open Graph and Twitter card tags (type, title, description, URL, image `https://remoteharness.app/og.png`, locale), and a favicon (the mark as SVG at `/favicon.svg`, also served at `/favicon.ico`). The Open Graph image SHALL be declared with its width, height, media type and a translated alternative text, and the declared width and height MUST be those of the bundled file. The landing's title SHALL name Remote Harness, Claude Code and Codex and MUST NOT exceed 60 characters, and its meta description MUST NOT exceed 160 characters, in each of the three languages. The Worker SHALL serve the brand image (`docs/brand/og.png`, bundled at build time) at `/og.png`, `/sitemap.xml` listing `/`, `/en/`, `/pt-br/`, `/es/` and every documentation page in every language, and `/robots.txt` allowing everything and naming the sitemap. The sitemap SHALL give each URL a `lastmod` with the date, time and UTC offset of the last committed change to that page's own source (for a documentation page, its text in that language; for a language's landing, the landing and that language's texts; for `/`, the landing and the texts of the three languages), and SHALL leave `lastmod` out of a URL whose date the build cannot establish (no history of the files, or a source with changes not yet committed) instead of using the build time. A documentation page added later MUST get its `lastmod` with no other change than the page itself.

#### Scenario: Social preview
- **WHEN** a chat app unfurls `https://remoteharness.app/pt-br/`
- **THEN** it gets the Portuguese title and description and the brand image from `https://remoteharness.app/og.png`, with the image's width and height and a Portuguese alternative text

#### Scenario: Sitemap
- **WHEN** a crawler fetches `/sitemap.xml`
- **THEN** it receives XML with the four landing URLs and the docs pages, each with the time its page last changed

#### Scenario: Search result title
- **WHEN** a search engine reads `/en/`
- **THEN** the title names Remote Harness, Claude Code and Codex in at most 60 characters, and the description has at most 160

#### Scenario: New preview image
- **WHEN** `docs/brand/og.png` is replaced by an image of another size and the declared size stays as it was
- **THEN** the test suite fails naming the two sizes

#### Scenario: One page edited
- **WHEN** only the Portuguese troubleshooting page changes, the change is committed and the site is built again
- **THEN** that URL's `lastmod` is the time of that commit, and every other URL keeps its own

#### Scenario: Build without history
- **WHEN** the site is built where the history of its files is not available, or only its last commit is
- **THEN** the sitemap lists every URL without `lastmod`

#### Scenario: Uncommitted change
- **WHEN** the site is built while one documentation page has changes that are not committed
- **THEN** that page's URL has no `lastmod`, and the others keep theirs

#### Scenario: New page
- **WHEN** a documentation page is added in the three languages and the site is built
- **THEN** its three URLs are in the sitemap with their `lastmod`
