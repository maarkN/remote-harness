## ADDED Requirements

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

## MODIFIED Requirements

### Requirement: Documentation pages
The `apps/web` Worker SHALL serve user documentation under `/docs/`, rendered from Markdown pages kept in the repository (`apps/web/content/<locale>/<slug>.md`) with a front matter of `title`, `description` and an optional `applies` version note. The pages SHALL be, in this order: overview (`/docs/`), how it compares, getting started, using the app, the daemon, cloud server, security & privacy, privacy policy, troubleshooting, contributing. Each page SHALL show a sidebar with the pages, the current page's headings as anchors, previous / next links, and SHALL use the landing's tokens and fonts (dark first, light by system preference). Headings MUST have stable ids so anchors can be linked.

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
