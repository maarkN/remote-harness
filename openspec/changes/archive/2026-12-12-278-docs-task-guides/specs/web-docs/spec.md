## ADDED Requirements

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

## MODIFIED Requirements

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
