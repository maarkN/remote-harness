# web-docs Specification

## Purpose
The user documentation served under `/docs/` on remoteharness.app, in three languages, as the only user guide of the app, the daemon and the connection relay.

## Requirements

### Requirement: Documentation pages
The `apps/web` Worker SHALL serve user documentation under `/docs/`, rendered from Markdown pages kept in the repository (`apps/web/content/<locale>/<slug>.md`) with a front matter of `title`, `description` and an optional `applies` version note. The pages SHALL be, in this order and under these sidebar groups: Start (overview at `/docs/`, how it compares, getting started, using the app), Guides (Claude Code from your phone, Claude Code permission requests from your phone, Codex CLI from your phone) and Reference (the daemon, cloud server, security & privacy, privacy policy, troubleshooting, contributing). Each page SHALL show a sidebar with the pages under their translated group labels, the current page's headings as anchors, previous / next links that follow the page order across the groups, and SHALL use the landing's tokens and fonts (dark first, light by system preference). In a window of 760 px or less, where the sidebar sits above the text, the list of pages SHALL start closed under a control that opens it, so that the page's own title is on the first screen; the search field stays visible, and without JavaScript the list stays open. Headings MUST have stable ids so anchors can be linked.

#### Scenario: Open a page
- **WHEN** a visitor opens `/en/docs/getting-started/`
- **THEN** the page renders with its title, its sections, the sidebar marking it as current and links to the previous and next pages

#### Scenario: Version note
- **WHEN** a page's front matter has `applies: 0.7+`
- **THEN** the note "Applies to 0.7+" (translated) is shown under the title

#### Scenario: Privacy policy
- **WHEN** a visitor opens `/pt-br/docs/privacy/`
- **THEN** the privacy policy renders in Portuguese between security & privacy and troubleshooting in the sidebar

#### Scenario: Comparison after the overview
- **WHEN** a visitor reads the overview and follows its "next" link
- **THEN** the comparison page opens, and its own "next" link leads to getting started

#### Scenario: Sidebar groups
- **WHEN** a visitor opens any docs page in Spanish
- **THEN** the sidebar shows the pages under the Start, Guides and Reference labels in Spanish, and "next" on "Using the app" opens the first guide

#### Scenario: Phone-width window
- **WHEN** a visitor opens a guide on a phone
- **THEN** the page's title and first lines are on the first screen, under the search field and a closed "Pages" control that opens the grouped list

### Requirement: Documentation languages
Docs SHALL follow the landing's language model: `/docs/…` negotiates from `Accept-Language` (with `Vary: Accept-Language`), `/en/docs/…`, `/pt-br/docs/…` and `/es/docs/…` are fixed, each page carries the language switcher, `hreflang` alternates and a canonical link. The three languages MUST have the same set of pages; a page missing in a language SHALL be rendered from en-US with a notice saying so.

#### Scenario: Portuguese reader
- **WHEN** a browser with `Accept-Language: pt-BR` opens `/docs/daemon/`
- **THEN** the Portuguese page is returned with `Content-Language: pt-BR`

#### Scenario: Untranslated page
- **WHEN** a language has no file for a slug
- **THEN** the English page is shown with a notice that the translation is pending

### Requirement: Documentation search
Each docs page SHALL offer a search field that filters an embedded index of the current language's sections (page title, heading, text) as the visitor types, listing matching headings as links to their anchors, without calling any service.

#### Scenario: Search a term
- **WHEN** the visitor types "relay" on any docs page
- **THEN** the sections whose heading or text mention it are listed, each linking to its page and anchor

### Requirement: Documentation links and checks
The landing's Docs links, the app's Settings → App → Documentation and the tray's Documentation item SHALL open the docs; the sitemap SHALL list every docs page in every language; the README SHALL point to the docs. A test SHALL render every page in every language and verify that every internal link and anchor resolves. The check SHALL run as one case per language, each with a time budget that covers rendering every page of that language on a loaded CI runner (the whole suite of every package running at once), so the check never fails for time alone; a broken link or anchor MUST still fail the case of its language.

The docs SHALL be the only user guide. `README.md` SHALL keep what the project is (pitch, screenshots, status, features, how it works), a short security summary, the one-line install, links from each user topic (install per system, pairing, the app, the daemon and its config file, notifications, updates, security, troubleshooting, uninstall) to its docs page, development, contributing and license. `README.pt-BR.md` SHALL follow the same outline in Portuguese, linking `/pt-br/docs/`. Developer-only topics (building and signing the app, Makefile targets, Firebase for self-built apps, the push relay deploy, the connection relay deploy, over-the-air publishing, the website deploy) SHALL live in `CONTRIBUTING.md`. Texts elsewhere (docs pages, landing) MUST NOT send users to the README for a user topic.

#### Scenario: Broken link
- **WHEN** a page links to `/en/docs/missing/` or to an anchor no heading has
- **THEN** the test suite fails naming the page and the link

#### Scenario: Loaded CI runner
- **WHEN** the test suite runs with every package's tests in parallel on a CI runner
- **THEN** each language's link check finishes within its time budget and fails only for a broken link or anchor

#### Scenario: Unknown page
- **WHEN** a visitor opens `/docs/nothing-here/`
- **THEN** the branded 404 page is returned

#### Scenario: WSL setup from the README
- **WHEN** a reader looks for the WSL2 notes in the README
- **THEN** they find a link to the getting-started and troubleshooting pages of the docs, not a copy of the notes

#### Scenario: Deploying the push relay
- **WHEN** a contributor looks for how to deploy the push relay
- **THEN** the steps are in `CONTRIBUTING.md`, and the README links there from its development section

#### Scenario: Deploying the connection relay
- **WHEN** a contributor looks for how to deploy the US and Brazil connection relays
- **THEN** `CONTRIBUTING.md` has the `make deploy-relay` and `make deploy-relay-br` steps, the DNS records and the Fly certificate

### Requirement: Privacy policy address
The privacy policy SHALL also be served at `/privacy` (with or without the trailing slash) in the language negotiated from `Accept-Language`, with the same content as `/docs/privacy/` and `https://remoteharness.app/privacy` as its canonical URL, so the stores can link one stable address. The policy SHALL name its publisher (Alvyn Tech) and a privacy contact (`privacy@remoteharness.app`), and SHALL say how to ask for the deletion of the error reports and performance data already sent.

#### Scenario: Store link in Portuguese
- **WHEN** a browser that prefers Portuguese opens `/privacy`
- **THEN** the privacy policy renders in Portuguese with a `Vary: Accept-Language` header and the canonical URL `https://remoteharness.app/privacy`

#### Scenario: No language preference
- **WHEN** a client without `Accept-Language` opens `/privacy/`
- **THEN** the privacy policy renders in English

#### Scenario: Contact
- **WHEN** a visitor reads the policy in any language
- **THEN** it names Alvyn Tech as the publisher and links `privacy@remoteharness.app`

### Requirement: Connection relay self-hosting docs
The daemon page SHALL have a "Self-hosting the connection relay" section, in en-US, pt-BR and es-ES, that says what the relay can and cannot see, how to run its Docker image behind a TLS-terminating proxy (the port, the environment variables for the limits and the client IP header, the health check) and how to point the daemon at it with the `relays` list in the configuration file.

#### Scenario: Run my own relay
- **WHEN** a reader looks for how to self-host the connection relay
- **THEN** the daemon page in their language explains running the image and listing its `wss://` URL in `relays`

### Requirement: Cloud server docs
The docs SHALL have a "Cloud server" page (`/docs/cloud-server/`), in en-US, pt-BR and es-ES, for running the daemon on a cloud VM. It SHALL say that the relay path needs no inbound port, only outbound HTTPS to the connection relays, the push endpoint and the git remote; that the direct path (`wsPort`, 7337) is optional, works on a provider's public IP only when that IP is on an interface of the VM (otherwise over a VPN), and is opened with rules given per provider (AWS, DigitalOcean, Google Cloud, Oracle Cloud, `ufw`), never opening the hooks port; how the daemon keeps running without a login (`loginctl enable-linger`, the systemd user unit, the Secret Service and its `0600` file fallback, no systemd); how the terminal behaves over SSH (`TERM`, a UTF-8 locale, attaching and detaching tmux); and how to troubleshoot unstable connections (the keepalive intervals against NAT and load balancer idle timeouts, updating both sides, the daemon log lines, load balancers), linking #442. The daemon and troubleshooting pages SHALL link to it.

#### Scenario: Port question
- **WHEN** someone setting up a daemon on an AWS instance opens the cloud server page
- **THEN** it says that no inbound rule is needed for the relay path and which security group rule opens the optional direct path

### Requirement: Comparison page
The docs SHALL have a "How it compares" page (`/docs/compare/`), in en-US, pt-BR and es-ES, that sets Remote Harness next to Remote Control (built into Claude Code) and to an SSH client with tmux in one table. The table SHALL have these rows: the agents each one drives, the account it needs, what carries the session and who can read it, and notifications. Further rows (what the phone shows, several profiles and computers, price and license) SHALL appear only while every statement they make about Remote Control has a source. The page SHALL describe the other apps for coding agents on the phone as a group, by what to check when choosing one, and SHALL say when Remote Control or plain SSH fits better. Every statement about another product MUST come from that product's own documentation or repository and link it, and the page SHALL show the date those sources were read, with the same links and the same date in the three languages; the SSH column describes a way of working, not a product, and needs no source. The page MUST NOT rank products or state about another product anything its source does not say. The docs overview, the landing FAQ (an item about Remote Control, in the three languages) and both READMEs SHALL link to the page, and MUST NOT state about another product anything the page does not state.

#### Scenario: Remote Control question
- **WHEN** a visitor who uses Remote Control opens `/en/docs/compare/`
- **THEN** the table shows what Remote Control needs and what carries its traffic, each linked to Anthropic's documentation, next to the same rows for Remote Harness

#### Scenario: Another option fits better
- **WHEN** a visitor only runs Claude Code on a claude.ai plan and wants nothing installed on the computer
- **THEN** the page says Remote Control is the simpler choice for that case

#### Scenario: Dated sources
- **WHEN** a visitor reads a statement about another product in any language
- **THEN** it links that product's own documentation or repository, and the page shows the date the sources were read, the same in the three languages

#### Scenario: Translation drops a source
- **WHEN** the Portuguese page lacks a link to a source that the English page has, or has it fewer times
- **THEN** the test suite fails naming the link

#### Scenario: Row without a source
- **WHEN** nothing in Anthropic's documentation says how Remote Control handles several profiles
- **THEN** the table has no "several profiles and computers" row, in any language

#### Scenario: From the landing
- **WHEN** a visitor opens "How is it different from Claude Code's Remote Control?" in the landing FAQ, in any language
- **THEN** the answer links the comparison page in that language, and says about Remote Control only what that page says

### Requirement: Task guides
The docs SHALL have a "Guides" group with one page per task, in en-US, pt-BR and es-ES, each naming its task and its agent in the title and in the description: "Use Claude Code from your phone" (`/docs/claude-code-on-your-phone/`: what is needed, the install, pairing, the first session with the alias, what the phone can do, away from home, the limits), "Approve Claude Code permission requests from your phone" (`/docs/claude-code-permissions-on-your-phone/`: the notification with Allow and Deny, the lock screen and the live status, the widget, hands-free, always-allow rules and permission modes, what the push carries, and which other agents ask the same way) and "Use Codex CLI from your phone" (`/docs/codex-on-your-phone/`: the Codex profile, trusting its hooks, what works like Claude Code and what differs). A guide SHALL take the reader from the task to its end on one page: it shows the commands and the entries the task itself needs, and links the section of the docs that documents every alternative, further option and limit instead of repeating it. The docs overview SHALL list the guides, and the lead of the landing's "Docs & FAQ" section SHALL link the first two, in the three languages.

#### Scenario: Task in the title
- **WHEN** a search engine reads a guide in any of the three languages
- **THEN** its title and its description name the agent (Claude Code, or Codex for the third) and the phone

#### Scenario: From the task to a session
- **WHEN** a reader who already runs Claude Code follows "Use Claude Code from your phone" from top to bottom
- **THEN** they have installed the daemon, paired the phone and opened a session with their alias, leaving the page only to get the app

#### Scenario: Details stay where they are documented
- **WHEN** the Codex guide reaches the profile
- **THEN** it shows the one entry a Codex profile needs and the step that trusts the hooks, and links "Codex profiles" on the daemon page for every other key

#### Scenario: From the landing
- **WHEN** a visitor reads the lead of "Docs & FAQ" on the Spanish landing
- **THEN** it links the Claude Code guide and the permission requests guide in Spanish

#### Scenario: Guide in Portuguese
- **WHEN** a browser that prefers Portuguese opens `/docs/claude-code-permissions-on-your-phone/`
- **THEN** the guide renders in Portuguese, under the translated Guides label in the sidebar
