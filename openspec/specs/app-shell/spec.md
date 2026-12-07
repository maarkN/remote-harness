# app-shell Specification

## Purpose
Provides the foundation of the mobile app: terminal visual identity, navigation and a resilient connection to the daemon.

## Requirements

### Requirement: App icon
The app SHALL have an icon with the Remote Harness mark (Cursor Signal: a terminal cursor block with the `>` prompt cut out of it and three signal arcs leaving it to the right) in the amber accent, in a 78 % box centered on the flat warm dark `#1C1A17`, with no gradient and no glow, generated from code by `apps/mobile/scripts/icons.mts` together with the splash image, the Android adaptive, themed and notification icons, the favicon and the Live Activity icon. Sizes under 24 px (notification, favicon, Live Activity, menu bar) SHALL use the bold weight of the mark. No asset MAY show the Claude spark or any other agent's symbol. The same script SHALL also generate one flat alternate app icon per theme — background and mark in that theme's colors — for "App icon follows the theme" below. On iOS the main icon and every alternate icon SHALL have a dark and a tinted variant besides the default one: dark, the mark in its accent on a transparent background (the system draws its dark background behind it); tinted, the mark in white on a transparent background (the system tints it); so iOS shows the same features in every appearance instead of deriving them from the whole square.

#### Scenario: iPhone home screen
- **WHEN** the app is installed
- **THEN** the icon shown is the amber Cursor Signal on the flat warm dark

#### Scenario: Android themed icon
- **WHEN** the launcher applies a themed (monochrome) icon
- **THEN** the bold mark is used as the monochrome layer inside the adaptive safe zone

#### Scenario: Regenerating
- **WHEN** a developer runs `pnpm --filter @remote-harness/mobile icons`
- **THEN** every asset in `apps/mobile/assets` (including the per-theme alternate icons) and the brand banner in `docs/brand` are rewritten from the same mark source

#### Scenario: Dark Home Screen
- **WHEN** the iPhone's Home Screen icons are set to Dark
- **THEN** the app icon shows the amber mark on the system's dark background, with no square of `#1C1A17` derived from the default icon

#### Scenario: Tinted Home Screen
- **WHEN** the Home Screen icons are tinted
- **THEN** the app icon shows the mark in the tint, from its own tinted variant, also with an alternate icon on

### Requirement: Authenticated connection
When starting with paired credentials, the app SHALL connect to the daemon and send `auth` as the first message; without credentials, it MUST open the pairing screen at once, with no step before it.

#### Scenario: Not paired
- **WHEN** the app opens for the first time
- **THEN** the pairing screen is shown at once, in the language "Same as the phone" resolves to

#### Scenario: Not paired, language already chosen
- **WHEN** the app opens with no computer paired and a language saved on the device
- **THEN** the pairing screen is shown at once, in the saved language

### Requirement: Automatic reconnection
When the connection is lost, the app SHALL try to reconnect with exponential backoff (1 s up to 30 s), reconnect immediately when returning to the foreground, and resubscribe to open sessions with the last cursor received. A connection attempt that has not opened after 10 s SHALL be abandoned and counted as unreachable; while reconnecting after an unreachable attempt, the indicator MUST say the computer may be asleep or offline.

#### Scenario: Network change
- **WHEN** the phone switches from Wi-Fi to 4G
- **THEN** the app reconnects and the conversation continues from where it left off, without duplicate messages

#### Scenario: Connection indicator
- **WHEN** the connection drops
- **THEN** the app shows the "reconnecting" state at the top

#### Scenario: Computer asleep
- **WHEN** the computer went to sleep and connection attempts get no answer
- **THEN** the indicator says the computer is not answering and may be asleep or offline, and the app reconnects by itself once it wakes

### Requirement: Requests with timeout
Requests SHALL be correlated by `id` and fail with an error after 15 s without a response.

#### Scenario: Daemon does not respond
- **WHEN** a request goes 15 s without a response
- **THEN** the promise is rejected with a timeout error

### Requirement: Theme tokens
The app SHALL define its colors as semantic tokens with the same names in every theme: `background`, `surface`, `surfaceRaised`, `border`, `borderStrong`, `text`, `textMuted`, `textDim`, `accent`, `accentText`, `accentInk`, `accentSoft`, `success`, `successSoft`, `warning`, `warningSoft`, `danger`, `dangerSoft`, `info`, `infoSoft`, `diffAdd`, `diffRemove`, `scrim`, `backdrop` and the 16 ANSI colors of the raw terminal. Every component, screen, the markdown renderer, the raw terminal, the status bar, the navigation header, menus and sheets MUST read colors from the current theme at render time; a hex color literal MUST NOT appear in the app source outside the theme module (generated files, tests and the Live Activity layout's fallbacks excepted). Text and icons in the accent color SHALL use `accentText`; fills, borders and dots SHALL use `accent`; text over an accent fill SHALL use `accentInk`.

#### Scenario: Default dark theme
- **WHEN** the app starts with no saved preference
- **THEN** it renders the dark theme: background `#0D0D0D`, text `#E8E6E3`, accent `#E8A33D`, warning `#F3DC7A`, monospaced font

#### Scenario: Palette parity
- **WHEN** a token is added to the theme type
- **THEN** every theme must define it with a valid `#RRGGBB` or `#RRGGBBAA` color, or the typecheck and the palette test fail

#### Scenario: Literal color outside the theme
- **WHEN** a component under `apps/mobile/src` uses a hex color literal outside `core/theme`
- **THEN** the color guard test fails

### Requirement: Theme preference
The app SHALL keep a theme family on the device (`remoteHarness`, `catppuccin` or `dracula`; `remoteHarness` by default), and the phone's light or dark appearance SHALL pick the family's half: Remote Harness is Dark in dark mode and Light in light mode, Catppuccin is Catppuccin Mocha and Catppuccin Latte, Dracula is Dracula and Light. The app MUST NOT offer a way to force dark or light. A choice saved by an earlier version SHALL be read once as its family: System, Dark and Light as Remote Harness, Catppuccin Mocha and Catppuccin Latte as Catppuccin, Dracula as Dracula. Settings SHALL offer the choice as a single row naming the family ("Theme · Catppuccin") with the half on screen under it ("Mocha now · follows the system"), that opens a modal with a scrollable list of the three families, each row showing a fixed-size preview swatch with both halves side by side, the family's name, the names of its two halves ("Mocha · Latte") and a check mark on the selected family. Tapping a row SHALL apply that family immediately while the modal stays open, so the live preview can be compared against the others, and a "Done" action SHALL close it. Changing the family or the system appearance SHALL re-render every screen without restarting the app. The status bar style, the action sheet appearance, the markdown color scheme and the terminal theme SHALL follow the resolved half, and the app MUST leave the native color scheme to the phone, so alerts and the keyboard always follow the system. Family names and the halves' names SHALL be translated (pt-BR, en-US, es-ES).

#### Scenario: System follows the phone
- **WHEN** the family is Remote Harness and the phone switches to light mode
- **THEN** the app renders the Light theme at once, and Dark when the phone goes back to dark mode

#### Scenario: Only dark available
- **WHEN** a user who picked the Dark theme in an earlier version switches the phone to light mode
- **THEN** the app turns to the Light theme: no choice keeps a dark theme in light mode any more

#### Scenario: Catppuccin halves
- **WHEN** the family is Catppuccin and the phone is in dark mode
- **THEN** the app renders Catppuccin Mocha, and Catppuccin Latte once the phone switches to light mode

#### Scenario: Picking Dracula
- **WHEN** the phone is in dark mode and the user opens the Theme row and taps the Dracula row in the list
- **THEN** every open screen, the terminal and the sheets switch to the Dracula palette, the choice is restored on the next launch, and system alerts keep following the phone

#### Scenario: Live switch
- **WHEN** the resolved theme changes while a conversation and its terminal are open
- **THEN** both re-render with the new palette, including the xterm.js colors, without reopening them

#### Scenario: Comparing themes before closing
- **WHEN** the user taps Catppuccin and then Dracula inside the open theme list without tapping Done
- **THEN** the app renders Catppuccin and then Dracula in turn, and the check mark follows the last tapped row

#### Scenario: Theme row label
- **WHEN** the family is Catppuccin and the phone is in dark mode
- **THEN** the Appearance card's Theme row reads "Theme · Catppuccin" with "Mocha now · follows the system" under it

#### Scenario: Choice saved by an earlier version
- **WHEN** an earlier version saved the Dark theme and the app starts with the phone in light mode
- **THEN** the family is Remote Harness and the app renders the Light theme

### Requirement: Agent colors
The app SHALL define fixed colors for the agents, independent of the theme: Claude Code `#D97757`, Codex `#2FBF8F`, Gemini `#E3729E`, Kimi `#5B9BF5`, Qwen `#8C6CF5`. Model providers (OpenRouter) SHALL be shown with a neutral outline and MUST NOT get a color of their own. Agents and providers with an icon registered (`src/ui/agent-icons/`) SHALL show that icon in the agent badge (drawn in the agent's color) or the provider chip (drawn in the chip's neutral color) instead of the agent badge's two-letter code; an agent or provider without a registered icon MUST keep the two-letter code / text-only chip, so a future agent id never goes unrepresented. Claude Code's icon SHALL be a neutral placeholder, three crossing strokes like the README banner's Claude chip, and MUST NOT be Anthropic's spark or any other company's mark: App Review guideline 5.2.1 forbids third-party trademarks without permission. The Live Activity's agent badges (`assets/live-activity/agent-<id>.png`, generated by `scripts/icons.mts`) SHALL draw the same placeholders as the app. Gemini's icon SHALL be a neutral placeholder (a square), like the Codex, Kimi and Qwen ones, not Google's mark.

#### Scenario: Agent color across themes
- **WHEN** the theme changes
- **THEN** the color that identifies Claude Code stays `#D97757`

#### Scenario: Agent badge shows its icon
- **WHEN** a session's profile uses Claude Code
- **THEN** its agent badge shows the three-stroke placeholder on the `#D97757` badge, not the `cl` code nor a plain circle

#### Scenario: Claude mark matches the landing
- **WHEN** the app's `ClaudeIcon` path and the landing's `claude` mark are compared
- **THEN** they differ: neither the app's icon nor the Live Activity badge draws Anthropic's spark

#### Scenario: Gemini badge
- **WHEN** a session's profile uses Gemini CLI
- **THEN** its agent badge shows the square placeholder on the `#E3729E` badge

#### Scenario: Provider chip shows its icon
- **WHEN** a profile routes through OpenRouter
- **THEN** its `via OpenRouter` chip shows the OpenRouter icon next to the text

#### Scenario: Unregistered agent falls back to the letter code
- **WHEN** an agent id has no icon registered in `src/ui/agent-icons/`
- **THEN** its badge keeps showing the two-letter code, exactly as before this change

### Requirement: Theme palettes
The app SHALL ship five palettes, each defining every semantic token and the 16 ANSI colors: Dark (default; background `#0D0D0D`, accent `#E8A33D`), Light (background `#F3F3F1`, accent `#E8A33D`, `accentText #925B09`), Dracula (background `#282A36`, accent `#BD93F9`, official terminal colors), Catppuccin Mocha (background `#1E1E2E`, accent `#FAB387`, official terminal colors) and Catppuccin Latte (background `#E6E9EF`, accent `#FE640B`, `accentText #A33E00`, official terminal colors). In every palette the text colors (`text`, `textMuted`, `accentText`, `success`, `warning`, `danger`, `info`) MUST reach a 4.5:1 contrast ratio over `background`, `surface` and `surfaceRaised`; `text` and `textMuted` MUST reach it over the selected row (`accentSoft` over `surface`); `accentText` and each status color MUST reach it over its own soft fill (`accentSoft`, `successSoft`, `warningSoft`, `dangerSoft`, `infoSoft`) composited over `background` and over `surface`; and `accentInk` MUST reach it over `accent`. `textDim` is decorative: it MUST reach 3:1 over the three surfaces and MUST NOT color text or placeholders, which use `textMuted` instead. A profile's color, where it paints a profile's name, SHALL keep its hue and have its lightness adjusted until it reaches 4.5:1 (3:1 for bold text) over the theme's surfaces and the selected row; a color that is not a hex color SHALL fall back to a theme text color. Agent colors MUST NOT change with the theme.

#### Scenario: Body text contrast
- **WHEN** the palette test runs
- **THEN** every theme's text colors over its three surfaces measure at least 4.5:1

#### Scenario: Status badges
- **WHEN** a session row shows a warning badge (warning text on `warningSoft`) in the Light or Latte theme
- **THEN** the text measures at least 4.5:1 against the fill as drawn over the card

#### Scenario: Latte accent as text
- **WHEN** a label is drawn in `accentText` on the Catppuccin Latte surface
- **THEN** it uses `#A33E00`, not the `#FE640B` fill, and reads at 4.5:1 or better

#### Scenario: Dim color stays decorative
- **WHEN** a component passes `textDim` as a text color or a placeholder color
- **THEN** the typecheck or the color guard test fails

#### Scenario: Readable profile name
- **WHEN** a profile colored `#E5C07B` (a setup default) is shown in bold on the Light theme
- **THEN** its name is drawn in a darker shade of that hue that reaches 3:1 over every surface, and the profile's stored color does not change

### Requirement: Settings screen
The Settings route SHALL be a list of sections that fits on one screen of a regular phone without scrolling, in this order: **Computer**, **Devices**, **Appearance**, **Profiles**, **Sessions**, **Notifications**, **Permissions**, **Voice** and **App**. Each row SHALL show an icon, the section's title, one line with its current state and a chevron, and the app version SHALL stay under the list. Tapping a row SHALL open the section's own screen, titled after the section and with the usual back navigation, holding the cards that belong to it; the Permissions row SHALL open the Permissions screen directly (which lists every system permission the app and the computer rely on, its status, why it's needed, and how to fix it).

The sections SHALL hold: **Computer** — the connection card (the connection pill; the computer name, the alias when set else its hostname; one line `host:port · remote-harness <version> · protocol <n>` leaving unknown parts out), Computers (every paired computer: switch, rename, forget, add another — the one place to rename or forget a computer) and Computer update (the daemon version and update channel with a `main` / `development` selector, `Check for updates`, the available version, `Update the computer` after a confirmation that warns about a downgrade and about busy sessions, the run progress and its outcome; for a daemon without remote updates, the `remote-harness update` command); **Devices** — the phones and tablets paired with the computer, Add device and revoke; **Appearance** — a Theme row naming the resolved theme that opens the theme picker modal and an App icon row naming the current choice that opens the icon picker modal (Match theme, Original, and one per theme; see "App icon follows the theme"); **Profiles** — one row per profile with the agent badge, the name in the profile color, the dashed `via <provider>` chip when the profile has a provider, and `<agent> · <config dir> · alias <id>`; tapping opens a details sheet with the agent, the alias, the config dir, the profile's notifications toggle and, for a profile with a provider, the provider, its default model and the credits left, or the hint to run `remote-harness provider key <id>` when no key is stored; **Sessions** — New session (`Open the session after creating it` toggle, on by default, per device), Prompt templates and Keyboard (`Return key sends` toggle, off by default, per device, with the hint that the on-screen keyboard then has no new line; autocorrect in the message input); **Notifications** — `Push notifications` toggle for this phone with the hint "Only this phone · never the conversation", showing the push status and test while on; `Live status` toggle; a `Muted` row with `N profiles · M sessions` that opens a sheet with the per-profile switches and the muted sessions, each unmutable; **Voice** — transcription language, dictation polish and press-and-hold; **App** — version, `Check for updates`, `Documentation`, `Privacy Policy` (the privacy policy in the app language, the same page the store listings link), `Report a problem`, the app language and error reports; the runtime, the running update with its channel, the channel selector and the performance numbers of this run are developer details, shown only in developer mode (turned on and off, per device, by tapping the version seven times in a row, which says so in the transient status), in development builds and while the app follows the development channel.

The row summaries SHALL read: Computer `<machine name> · <connection status>`; Devices a fixed hint; Appearance `<resolved theme> · <app icon choice>`; Profiles `<N profiles> · <the agents used>`; Sessions the options that are on and the number of templates (a fixed hint when none); Notifications `Push on|off · Live status on|off`, then `N muted` when anything is muted; Permissions its hint; Voice the transcription language; App `<version> · <app language>`, with the update channel between them while the developer details show. In the offline demo the list SHALL have no Notifications row, Computer SHALL show the Demo card instead of Computers, and App SHALL leave out error reports and performance numbers. The header button of the session list, ⌘, and the `remoteharness://settings` link SHALL open the sections list. All texts MUST be translated.

#### Scenario: Sections list
- **WHEN** the user opens Settings on a phone with the dark theme, the icon matching the theme, two profiles (Claude Code and Codex), push on and nothing muted
- **THEN** the nine rows are visible without scrolling, Appearance reads "Dark · Match theme", Profiles "2 profiles · Claude Code, Codex" and Notifications "Push on · Live status on"

#### Scenario: Open a section
- **WHEN** the user taps Notifications
- **THEN** a screen titled Notifications opens with the push, live status and Muted rows, and Back returns to the list

#### Scenario: Demo mode
- **WHEN** the offline demo is on
- **THEN** the list has no Notifications row, Computer shows the Demo card and no Computers card, and App has no error reports or performance cards

#### Scenario: Rename the machine
- **WHEN** the user taps Edit on the Machine card of the Computer section, types "MacBook Pro" and saves
- **THEN** the card, the Computer row and every `{{machine}}` text show "MacBook Pro" until the alias is cleared

#### Scenario: Profile row
- **WHEN** the profile "Personal" uses `~/.claude` and alias `personal`
- **THEN** its row in the Profiles section shows the Claude Code badge, "Personal" and `Claude Code · ~/.claude · alias personal`, and tapping it opens the details with the notifications toggle

#### Scenario: OpenRouter profile details
- **WHEN** the profile "Work" has provider OpenRouter with a stored key and $42.10 of credits left
- **THEN** its row shows the `via OpenRouter` chip and its details list the provider, the default model and `$42.10 left`

#### Scenario: Muted summary
- **WHEN** one profile and two sessions are muted
- **THEN** the Muted row of the Notifications section reads "1 profile · 2 sessions", its sheet lists them, and the Notifications row of the list ends with "3 muted"

#### Scenario: Update the computer
- **WHEN** the daemon reports 0.13.0 available on `main` and the user confirms "Update the computer" in the Computer section
- **THEN** the card shows fetching, building and restarting, reconnects and shows 0.13.0

#### Scenario: Turn off auto-open
- **WHEN** the user turns off "Open the session after creating it" in the Sessions section
- **THEN** the choice is kept on this device across restarts, and the next successful `Start session` returns to the session list instead of opening the new session

#### Scenario: Open Permissions
- **WHEN** the user taps the Permissions row
- **THEN** the Permissions screen opens, showing the "On this phone" and "On this computer" sections

#### Scenario: Return key sends
- **WHEN** the user turns on "Return key sends" in the Sessions section
- **THEN** the choice is kept on this device across restarts, and the composer's on-screen return key sends

#### Scenario: Pick a language in Settings
- **WHEN** the user taps `Español` in the Language card of the App section
- **THEN** the section, the Settings list, their headers and every other open screen switch to Spanish at once, and the choice is kept across restarts

#### Scenario: Developer details hidden
- **WHEN** a store build on the production channel opens Settings → App
- **THEN** it shows the version, Check for updates and the language, but no runtime, channel selector or performance numbers

#### Scenario: Developer mode
- **WHEN** the user taps the version seven times in a row
- **THEN** "Developer mode on" shows, and the runtime, the update channel selector and the performance numbers appear until it is turned off the same way

#### Scenario: Privacy policy from Settings
- **WHEN** the user taps `Privacy Policy` in Settings → App with the app in Portuguese
- **THEN** the app opens `https://remoteharness.app/pt-br/docs/privacy/`, the privacy policy URL of the pt-BR store listing

### Requirement: Tablet layout
The app SHALL lay itself out by window width and height (points on iOS, dp on Android): below 700 wide, or below 500 tall at any width, the phone layout (one pane; Split View one third, Slide Over and an iPhone in landscape included); from 700 to 1099 wide two columns, the session list (340 wide) beside the conversation, with the inspector opening as a side sheet from a header button; from 1100 wide three columns, the list, the conversation (content at most 760 wide, the permission card and the queue sharing that width) and the inspector (320 wide by default). In the two-column class in portrait, the list SHALL instead slide over the dimmed conversation, opening on its own while no session is open and closing when one is picked. On the list and on a session's conversation, at every width from 700, a sidebar button (a panel icon) SHALL sit at the leading edge of the header: in portrait it slides the list over the conversation, otherwise it hides or shows the list's column; the session header's inspector button SHALL open or close the side sheet on two columns and hide or show the third column on three, and the inspector itself SHALL offer the same. A hidden column SHALL give its width to the conversation, keep its state (search, filters, scroll) for when it comes back, and stay hidden across launches on that device until it is shown again. ⌃⌘S SHALL toggle the list and ⌥⌘I the inspector (no inspector shortcut on Android, which has no Option key), both listed in the ⌘/ sheet. The buttons' labels say whether they show or hide. The inspector SHALL have the tabs **Terminal** (the live mirror of the pane), **Subagents** (with the count in the tab, the same rows as the subagents sheet) and **Details** (the same rows as the session details sheet), SHALL be resizable between 280 and 420 by dragging its edge, and SHALL remember its tab and width while the app runs. All texts MUST be translated.

#### Scenario: Landscape iPad
- **WHEN** the window is 1180 wide and a session is open
- **THEN** the list, the conversation and the inspector are shown side by side, the inspector on its last tab

#### Scenario: Portrait iPad
- **WHEN** the window is 820 wide and taller than wide
- **THEN** the conversation fills the window, the sidebar button slides the list over it, and the inspector opens as a side sheet from its header button

#### Scenario: Hide both columns on a landscape iPad
- **WHEN** the window is 1180 wide, a session is open and the user taps the sidebar button and then the inspector button
- **THEN** the list and the inspector disappear and the conversation takes the whole width; the next launch shows them hidden too, and the same buttons, ⌃⌘S or ⌥⌘I bring them back with the list's search and filters as they were

#### Scenario: Landscape two columns
- **WHEN** the window is 1000 wide and wider than tall
- **THEN** the sidebar button hides the list beside the conversation and shows it again

#### Scenario: Slide Over
- **WHEN** the window is 320 wide
- **THEN** the phone layout is used and no inspector button is shown

#### Scenario: iPhone in landscape
- **WHEN** an iPhone in landscape gives the app a window 956 wide and 440 tall
- **THEN** the phone layout is used: the session list, then a session's conversation pushed over it, with no sidebar or inspector button

#### Scenario: Resize the inspector
- **WHEN** the user drags the inspector's edge 200 points to the left from its default width
- **THEN** the inspector is 420 wide, its maximum

### Requirement: Hardware keyboard shortcuts
With a hardware keyboard, on every layout (phones and tablets, iOS and Android; on Android Ctrl stands for ⌘ and only shortcuts on letters, digits, arrows, Enter and Esc reach the app), besides ⌘N (new session), ⌘, (settings) and ⌘⏎ (send now), the app SHALL offer: ⌘1 to ⌘9 to open the nth session of the list in its current order; ⌘F to find in the conversation on screen (opening its find bar with the field focused, or focusing the field of a bar already open) and, with no conversation on screen, to focus the session search; ⌘K and ⌥⌘F to focus the session search (returning to the list on phones); while the conversation's find bar is open, ⌘G and ⇧⌘G to go to the older and the newer match (⌘G does what Return does in the bar's field); ⌘T to open the open session's terminal (the inspector's Terminal tab on tablets, the terminal screen on phones); ⌘. to send Esc to the open session; ⌘⇧M to cycle its permission mode through default, accept edits and plan (never auto, which needs its confirmation); ⌘⇧Y / ⌘⇧N to allow or deny the oldest pending tool permission of the open session; ⌘↑ / ⌘↓ (and ⌥⌘↑ / ⌥⌘↓) to open the previous / next session of the list from inside a session, without wrapping and keeping the list as the screen "back" returns to; ⌘⇧O to open the open session's session sheet (its More options); ⌘L to focus its message input; and ⌘/ to open a translated **Keyboard shortcuts** sheet listing all of them, closed by Esc or ⌘/ again. ⌘⇧Y, ⌘⇧N, ⌘↑ and ⌘↓ MUST do nothing while a text field is focused. A permission MUST NOT be answered by a standard system shortcut: ⌘A (Select All) and ⌘D answer nothing.

Esc SHALL go back: from a session to the list, from any other pushed screen one step back, and close first, without leaving the screen, the topmost thing open over it: a sheet, a menu, the permission mode picker, the image viewer or the conversation's find bar (also while its field is focused). While a text field is focused, Esc SHALL first close the composer's suggestions when they are open, else blur the field; the next Esc goes back. On the raw terminal screen Esc MUST NOT be taken (it belongs to the terminal); ⌘[ SHALL go back from any screen, the terminal included, even with a focused field.

On iOS and iPadOS, each shortcut with a modifier that the Keyboard shortcuts sheet lists SHALL carry its translated title while it is available, so the system lists it when the user holds ⌘ (and, on iPadOS, in the menu bar); one that is no longer available (⌘G and ⇧⌘G once the find bar closes) MUST drop out of that list. Plain keys (arrows, Enter, Esc, Tab) are not listed there. The titles SHALL follow the app language at once.

While the session list is the visible screen (the phone's list, or the tablet's sidebar), ↑ / ↓ SHALL move a visible focus ring between sessions, scrolling to keep it in view, and Enter SHALL open the selected session; these keys MUST do nothing while a text field is focused. In the session sheet (More options), on iOS and Android, ↑ / ↓ SHALL move a visible highlight between its enabled actions, Enter SHALL run the highlighted one and Esc SHALL close the sheet.

#### Scenario: Open the third session
- **WHEN** the user presses ⌘3 with five sessions listed
- **THEN** the third session of the list opens

#### Scenario: Answer from the keyboard
- **WHEN** a tool permission is pending in the open session, no field is focused and the user presses ⌘⇧Y
- **THEN** the app sends `permission.respond` `allow` for that request

#### Scenario: Deny from the keyboard
- **WHEN** a tool permission is pending in the open session, no field is focused and the user presses ⌘⇧N
- **THEN** the app sends `permission.respond` `deny` for that request

#### Scenario: Select All never answers
- **WHEN** a tool permission is pending in the open session, no field is focused and the user presses ⌘A or ⌘D
- **THEN** no permission is answered

#### Scenario: Select all keeps working
- **WHEN** the composer is focused and the user presses ⌘A
- **THEN** the text is selected and no permission is answered

#### Scenario: Cycle the mode
- **WHEN** the open session is in `acceptEdits` and the user presses ⌘⇧M
- **THEN** the app sends `session.setMode` `plan`

#### Scenario: Back to the list on a phone
- **WHEN** a session is open on a phone, no field is focused and the user presses Esc
- **THEN** the session list is shown

#### Scenario: Esc in the composer
- **WHEN** the composer is focused without suggestions and the user presses Esc twice
- **THEN** the first Esc blurs the composer and the second returns to the list

#### Scenario: Esc closes suggestions first
- **WHEN** the composer shows the `@` file suggestions and the user presses Esc
- **THEN** the suggestions close and the composer keeps its focus

#### Scenario: Terminal keeps Esc
- **WHEN** the raw terminal screen is open and the user presses Esc
- **THEN** the app stays on the terminal; ⌘[ returns to the session

#### Scenario: Arrows on a phone
- **WHEN** the phone shows the list with three sessions, no field is focused and the user presses ↓, ↓, Enter
- **THEN** the focus ring moves to the second session and Enter opens it

#### Scenario: Next session
- **WHEN** the second of three listed sessions is open, no field is focused and the user presses ⌘↓
- **THEN** the third session opens in its place and Esc returns to the list

#### Scenario: Last session
- **WHEN** the last listed session is open and the user presses ⌘↓
- **THEN** nothing changes

#### Scenario: More options from the keyboard
- **WHEN** a session is open and the user presses ⌘⇧O
- **THEN** its session sheet opens, and ↓ then Enter runs its first enabled action

#### Scenario: Focus the input
- **WHEN** a session is open and the user presses ⌘L
- **THEN** the message input is focused

#### Scenario: Shortcuts sheet
- **WHEN** the user presses ⌘/
- **THEN** the Keyboard shortcuts sheet lists the shortcuts with translated labels, and Esc closes it

#### Scenario: Find in the conversation
- **WHEN** a conversation is on screen and the user presses ⌘F
- **THEN** its find bar opens with the field focused, on a phone too, without leaving the conversation

#### Scenario: Search the list from a conversation
- **WHEN** a conversation is on screen and the user presses ⌘K or ⌥⌘F
- **THEN** the session search is focused (the list is shown first on a phone)

#### Scenario: Older and newer match
- **WHEN** the find bar shows "1/3" and the user presses ⌘G, then ⇧⌘G
- **THEN** the bar moves to "2/3", then back to "1/3"

#### Scenario: Esc closes the find bar
- **WHEN** the find bar is open with its field focused and the user presses Esc
- **THEN** the bar closes and the conversation stays on screen

#### Scenario: Esc closes the image viewer
- **WHEN** an image of the conversation is open full screen and the user presses Esc
- **THEN** the viewer closes and the conversation stays on screen

#### Scenario: Shortcuts in the system list
- **WHEN** the user holds ⌘ on an iPad with a hardware keyboard and the app in Spanish
- **THEN** the system lists the app's shortcuts with their Spanish titles, without Esc or the arrows

### Requirement: Edge swipe for the tablet sidebar
In the two-column class in portrait (overlay sidebar), a rightward swipe starting at the left edge of the window, below the header, SHALL open the session list. The list follows the finger and, on release, stays open past half its width or after a quick rightward flick; otherwise it slides back. With the list open, a leftward swipe on the dimmed area SHALL close it, following the finger, and a tap there SHALL still close it. Opening and closing SHALL slide, instantly when the system's reduced motion is on. ☰ SHALL open the list every time it is tapped while the list is closed, including the first tap after launch; a slide-out that finishes after the list was opened again MUST NOT hide it.

The edge swipe SHALL only exist on the list and on a session's conversation, where ☰ replaces the back button; there, the stack's back swipe MUST be off in this layout. Deeper screens (terminal, subagent, settings) MUST keep their back swipe and get no edge swipe, and phones MUST NOT get it at all. Swipes on the list's rows MUST keep their swipe actions.

#### Scenario: Open with the edge swipe
- **WHEN** an iPad in portrait shows a session's conversation and the user drags from the left edge 250 points to the right and lifts the finger
- **THEN** the list stays open over the dimmed conversation

#### Scenario: Short drag
- **WHEN** the user drags from the left edge 100 points slowly and lifts the finger
- **THEN** the list slides back and stays closed

#### Scenario: Close with a swipe
- **WHEN** the list is open and the user swipes left on the dimmed conversation
- **THEN** the list follows the finger and closes

#### Scenario: Phone back gesture
- **WHEN** the app runs on a phone and the user swipes from the left edge on a session
- **THEN** the stack goes back as before

#### Scenario: Reduced motion
- **WHEN** reduced motion is on and the user taps ☰
- **THEN** the list appears without the slide animation

#### Scenario: ☰ right after a close
- **WHEN** an iPad in portrait just launched, the list closed and the user taps ☰ before the slide-out finished on the JS thread
- **THEN** the list opens and stays open

### Requirement: Back navigation
The session list SHALL always be the first screen of the app's main stack, including when a link, a Live Activity or a notification opens another screen, and it MUST NOT show a back button. Every other screen SHALL show the stack's back button, which returns to the previous screen. The only exception is the portrait tablet layout, where ☰ replaces it on the list and on a session's conversation only. Opening a session SHALL do nothing when its conversation is already shown, SHALL replace the conversation of another session when one is shown, and SHALL be pushed otherwise, so back from a conversation never walks through earlier sessions.

#### Scenario: Session opened from a link
- **WHEN** the app starts from a Live Activity link to a session
- **THEN** the conversation shows a back button that returns to the list

#### Scenario: Back to the list
- **WHEN** a session was opened from a link and the user presses ⌘F on a phone
- **THEN** the list is shown without a back button

#### Scenario: Switching sessions in the sidebar
- **WHEN** a tablet shows session A and the user picks session B in the sidebar
- **THEN** B replaces A, and back from B leads to the screen before A

#### Scenario: Terminal on a portrait tablet
- **WHEN** an iPad in portrait opens a session's terminal
- **THEN** the terminal shows the back button, not ☰

### Requirement: App icon follows the theme
The app SHALL offer one alternate app icon per theme (Dark, Light, Dracula, Catppuccin Mocha, Catppuccin Latte — the same flat, glow-free artwork as "App icon"), selectable independently of the in-app theme through a device-only preference: **Original** (default; the default icon, whatever the theme), **Match theme** (the home-screen icon follows the theme family the user picked in Appearance and switches when that choice changes: Remote Harness keeps the original icon, which has its own light, dark and tinted variants, Catppuccin gives the Catppuccin Mocha icon and Dracula the Dracula icon, so the phone's light/dark switch never changes the icon nor shows the icon alert), or one specific theme's icon (**Custom**). Settings → App icon SHALL show an App icon row naming the current choice, opening a modal with a scrollable list of every choice (Match theme first, then Original and one per theme), each row showing a preview of the icon it applies and a check mark on the selected one; "Match theme"'s row previews the icon the picked family gives it (the original one with Remote Harness) and says that it follows the theme picked in Appearance. On iOS the icon SHALL change as soon as the preference or the picked theme changes (the OS shows its own confirmation alert on every change, so the app MUST NOT change it on a timer or any other repeated trigger). The app MUST NOT change the icon before both the saved theme and the saved app icon preference have been read at launch, and MUST NOT ask again for the icon it already asked for in the same launch; opening the app with an unchanged preference and theme MUST NOT change the icon. On Android the change SHALL be deferred until the user leaves the app on purpose (Home or Recents), since switching the active launcher activity removes the app's task: a permission dialog, the camera, a picker or a link the app opens MUST NOT apply it, nor turning the screen off. Whichever icon is active, the app SHALL keep opening every `remoteharness://` and `claude-remote://` link (pairing QR codes, notification taps). Devices that do not support alternate icons SHALL keep the default icon regardless of the preference.

#### Scenario: Default behavior
- **WHEN** the app is installed and the user has not changed Settings → App icon
- **THEN** the preference is "Original" and the home-screen icon is the default icon, in its light, dark or tinted variant

#### Scenario: System appearance switches
- **WHEN** the preference is "Match theme" and the iPhone switches from light to dark, whatever the family
- **THEN** the app icon does not change and iOS shows no icon alert

#### Scenario: Switching theme with Match theme
- **WHEN** the preference is "Match theme" and the user switches the app's theme to Catppuccin
- **THEN** the home-screen icon becomes the Catppuccin Mocha icon (on iOS right away with the system confirmation; on Android once the user leaves the app)

#### Scenario: Original regardless of theme
- **WHEN** the preference is "Original" and the user switches themes
- **THEN** the home-screen icon stays the default Tether mark on the dark gradient

#### Scenario: Picking a specific icon
- **WHEN** the user opens the App icon row and taps the Dracula row in the list
- **THEN** the home-screen icon becomes the Dracula icon and stays that way even if the app's theme later changes

#### Scenario: Unsupported device
- **WHEN** the device does not support alternate app icons
- **THEN** Settings → App icon has no effect and the default icon keeps showing

#### Scenario: Opening the app with a custom icon
- **WHEN** the preference is "Dracula", the home-screen icon is already the Dracula icon and the user opens the app
- **THEN** the icon is not changed and iOS shows no icon alert, even while the saved preferences are still being read

#### Scenario: Permission prompt on the first launch (Android)
- **WHEN** the app is opened for the first time with "Match theme" and the pairing screen asks for the camera permission
- **THEN** the app stays open behind the system prompt and the icon is not changed; it changes once the user goes Home

#### Scenario: Deep link with an alternate icon (Android)
- **WHEN** the Dark icon is active and the user scans a pairing QR code or taps a `remoteharness://` link
- **THEN** the link opens the app on the matching screen

### Requirement: In-app notices
While the app is in the foreground, when a session other than the one on screen finishes a turn, asks a tool permission, asks a question or has a plan ready for review, the app SHALL show a notice: a banner at the top of the screen with what happened ("Session Finished", "Permission Requested", "Has a Question", "Plan Ready for Review") and the session's title. Tapping it SHALL open that session; it SHALL go away on its own after a few seconds or when dismissed, and a newer notice replaces the one shown. While a screen reader runs the notice MUST NOT go away on its own (Dismiss closes it), and on iOS it SHALL be announced when it appears. No notice SHALL appear for the session on screen (its screen shows the event), for a muted session or profile, for a request created more than a minute ago (replayed on reconnect or after switching computers) or in the offline demo. A finished turn SHALL give a haptic only while push notifications are on for this phone. The notice needs no daemon change: it is derived from the session and permission updates the app already receives. Texts MUST be translated (pt-BR, en-US, es-ES).

#### Scenario: Finished elsewhere
- **WHEN** the user is reading session A and session B's turn ends
- **THEN** a banner reads "Session Finished" with B's title, and tapping it opens B

#### Scenario: Question in the open session
- **WHEN** the session on screen asks a question
- **THEN** no banner appears (the question card is already on screen)

#### Scenario: Muted profile
- **WHEN** a session of a muted profile asks a permission while another session is on screen
- **THEN** no banner appears

#### Scenario: Replayed request
- **WHEN** the app reconnects and the daemon lists a permission created ten minutes ago
- **THEN** no banner appears for it; the Waiting for you strip still lists it

#### Scenario: Notice with VoiceOver
- **WHEN** VoiceOver is on and session B asks a permission while session A is on screen
- **THEN** VoiceOver reads "Permission Requested" with B's title, and the banner stays until it is opened or dismissed

### Requirement: Sheets reachable with a screen reader

Every sheet the app draws over a screen (bottom sheets and centered pickers) SHALL expose its content to VoiceOver and TalkBack element by element: each row, switch, text field and button inside it MUST be reachable and activatable on its own, and the sheet MUST NOT be announced or activated as one element. The area outside the sheet that closes it on tap MUST NOT be a screen reader element, and it MUST NOT contain the sheet. While a sheet is open, VoiceOver MUST stay inside it (the screen behind is not reachable). With a screen reader, a sheet SHALL close only from its own controls (close, cancel, done or an action) or the VoiceOver escape gesture; the escape gesture MUST NOT close a sheet that does not close on a tap outside at that moment. Each sheet MUST keep a visible control that closes it. A source check MUST fail when a pressable with content is used as a sheet's backdrop.

#### Scenario: Rows of a sheet are separate elements

- **WHEN** VoiceOver is on and the user opens the theme, permission mode or session actions sheet
- **THEN** swiping moves through the sheet's title, each option and its close button one at a time, and a double tap on an option chooses it without closing the sheet unless that option closes it

#### Scenario: The backdrop is not reachable

- **WHEN** VoiceOver is on and a sheet is open
- **THEN** swiping never lands on the dimmed area outside the sheet nor on the screen behind it

#### Scenario: Escape gesture closes the sheet

- **WHEN** VoiceOver is on, a sheet is open and the user performs the escape gesture
- **THEN** the sheet closes as with a tap outside it

#### Scenario: A busy sheet stays open

- **WHEN** the close session sheet is closing the session and the user taps outside it or performs the escape gesture
- **THEN** the sheet stays open until the work ends

#### Scenario: Touch users keep tap outside

- **WHEN** VoiceOver is off and the user taps the dimmed area outside a sheet
- **THEN** the sheet closes, and a tap inside the sheet does not close it

#### Scenario: The pattern cannot come back

- **WHEN** a source file wraps a sheet's content in a pressable backdrop
- **THEN** the app's unit tests fail and name the file and line

### Requirement: Custom controls with a screen reader

Custom controls SHALL announce a translated label, a role and their state to VoiceOver and TalkBack. The title of each card and sheet MUST be announced as a heading. Glyphs that only decorate (bullets, dots, chevrons and arrows drawn as text, warning signs next to a text that already says it) MUST NOT be read aloud, also when they sit inside a control whose label is built from its content. A choice among options (permission modes, always-allow scopes, the new session's profile) MUST be exposed as radio buttons with a checked state instead of "●/○" glyphs. Every switch MUST have a label that names what it toggles. A dimmed backdrop that closes a sidebar or panel MUST have a label that says what it closes. All these texts MUST be translated in every app language.

#### Scenario: Headings
- **WHEN** VoiceOver is on and the user moves by headings in Settings
- **THEN** each card's title (Appearance, Notifications, Computers…) is announced as a heading

#### Scenario: Mode options are radios
- **WHEN** VoiceOver focuses the "plan" option of the permission mode sheet while the session is in plan mode
- **THEN** it reads "plan", its hint, "radio button, checked", and never "black circle"

#### Scenario: Labeled switch
- **WHEN** VoiceOver focuses a profile's switch in the session's mute controls
- **THEN** it reads the profile's name and the switch's state

#### Scenario: Sidebar backdrop
- **WHEN** VoiceOver focuses the dimmed area next to the iPad's overlay sidebar
- **THEN** it reads a translated "Hide sessions" button

### Requirement: Type scale

The app SHALL size text from one scale: 12, 13, 16, 18, 22 and 28 pt. Body text, conversation text and the prompt composer MUST be 16 pt, and no text in the app's screens MAY be smaller than 12 pt (the home screen widgets and the Live Activity keep their own sizes). Text MUST grow with the system text size (Dynamic Type), and conversation text MUST keep a line height of 1.5 times its size.

#### Scenario: Default size
- **WHEN** the system text size is the default and a session's reply is shown in the conversation
- **THEN** its text is 16 pt on 24 pt lines, and the session card's time and folder are at least 12 pt

#### Scenario: Text follows Dynamic Type
- **WHEN** the user raises the system text size
- **THEN** the conversation, the session list and Settings grow with it

### Requirement: Layouts for large text

When the system text size is 135 % of the default or more, the app SHALL be in large text mode, where layouts make room for text instead of cutting it: a text limited to N lines MAY take 2×N lines, the session card stacks its time and the items of its folder line one per line, the permission buttons (Deny, Always, Allow) stack vertically, and rows of details wrap. At every size, rows that hold text MUST grow with it and a button's label MUST wrap inside the button.

#### Scenario: Session card at an accessibility size
- **WHEN** the system text size is one of the accessibility sizes and the session list shows a session in a git worktree on a branch
- **THEN** the card shows a title of up to two lines over the card's width, then the time, the folder, the branch and the worktree each on its own line, with no text overlapping another

#### Scenario: Permission buttons stack
- **WHEN** the system text size is one of the accessibility sizes and a permission card asks for an answer
- **THEN** Deny, Always and Allow are full-width buttons one under the other, each label readable in full

#### Scenario: Session details wrap
- **WHEN** the system text size is one of the accessibility sizes and a session is open
- **THEN** the agent, profile, folder and state under the navigation bar wrap onto as many lines as they need and the permission mode selector takes the next line, never drawn over them

#### Scenario: Default sizes keep the compact layout
- **WHEN** the system text size is the default
- **THEN** the session card keeps its time beside the title and its folder line in one row, and the permission buttons share one row

### Requirement: Screens usable at the largest text size

At the largest accessibility text size the session list, the conversation and its composer SHALL stay usable. In large text mode the session list's header and the waiting strip MUST scroll with the list, and in a session the details above the conversation MUST scroll within 25 % of the window and the content between the conversation and the composer (permission cards, queue, banners) within 40 %. The empty composer MUST fit one line at the current text size.

#### Scenario: The session list scrolls
- **WHEN** the system text size is the largest accessibility size and the user scrolls the session list
- **THEN** the header and the waiting strip scroll away and the sessions come into view

#### Scenario: A permission in the conversation
- **WHEN** the system text size is the largest accessibility size and a session with a pending permission is open
- **THEN** the permission card scrolls within part of the screen, its Allow button can be reached by scrolling it, and the composer stays visible below it

#### Scenario: Empty composer
- **WHEN** the system text size is the largest accessibility size and the composer is empty
- **THEN** its placeholder shows on one full line, not clipped by the field

### Requirement: Capped text in bars and keys

Text in fixed-height chrome SHALL grow with the system text size up to 150 % of its default size and no further, keeping its line limit: the titles drawn in the navigation bar, the special keys and the triggers of the toolbar above the keyboard. The keyboard toolbar MUST keep the same height with the keys collapsed and expanded, and no navigation bar title MAY be clipped.

#### Scenario: Keys at the largest size
- **WHEN** the system text size is the largest accessibility size and the user expands the special keys above the keyboard
- **THEN** the keys show their labels at 150 % of their default size and the toolbar's height does not change

#### Scenario: Session title in the navigation bar
- **WHEN** the system text size is the largest accessibility size and a session is open
- **THEN** its title in the navigation bar is one line at 150 % of its size, truncated at the end, and not cut at the top or bottom

### Requirement: Touch targets and spacing

Every control the app draws SHALL take touches over at least 28 × 28 pt, with extra touch area where the visual must stay small. The buttons that answer the agent (permission, waiting strip, plan, question and handover cards) MUST be at least 44 pt tall with 12 pt between them; filter chips MUST be at least 36 pt tall with 8 pt between them; and the actions in a session's navigation bar MUST be 12 pt apart.

#### Scenario: Permission mode pill
- **WHEN** a session is open and the user taps just above or below the permission mode pill
- **THEN** the mode sheet opens, because the pill is at least 28 pt tall and its touch area extends past it

#### Scenario: Answering a permission
- **WHEN** a permission card shows Deny, Always and Allow
- **THEN** each button is at least 44 pt tall and 12 pt from the next one

#### Scenario: Removing a photo
- **WHEN** a photo is attached to the prompt
- **THEN** its remove button takes touches over at least 28 × 28 pt without covering the next photo's button

#### Scenario: Filter chips
- **WHEN** the session list shows its filter chips
- **THEN** each chip is at least 36 pt tall and 8 pt from the next one

#### Scenario: Header actions and title
- **WHEN** a session with a long title is open on an iPhone
- **THEN** the mute, terminal and more buttons are 12 pt apart and the title ends 12 pt or more before the first of them

### Requirement: Bold Text

When the system's Bold Text setting is on, the app SHALL draw every text and text field one weight heavier than designed: regular as medium, medium as bold, bold as extra bold and italic as medium italic, including the conversation's markdown and the navigation bar titles. The app MUST follow the setting when it changes, also while the app is in the background, without a restart.

#### Scenario: Bold Text on
- **WHEN** the user turns on Bold Text and returns to the app
- **THEN** the session list's titles, the conversation and the prompt field are drawn one weight heavier

#### Scenario: Bold Text off
- **WHEN** Bold Text is off
- **THEN** text keeps its designed weights

### Requirement: Increase Contrast

When the system asks for more contrast (Increase Contrast on iOS, High contrast text on Android), each theme SHALL switch to its high-contrast variant: the same surfaces and accent fill, with `text`, `textMuted`, `accentText` and the status colors at 7:1 or more over the surfaces, the selected row and their soft fills, icons at 4.5:1, `border` at 3:1 and `borderStrong` at 4.5:1, each color keeping its hue. A test MUST check these ratios for the five themes.

#### Scenario: Increase Contrast in a light theme
- **WHEN** the theme is Light and the user turns on Increase Contrast
- **THEN** muted text, status colors and borders are drawn darker in the same hues, and the background does not change

#### Scenario: Every theme has a variant
- **WHEN** the palette test runs
- **THEN** the high-contrast variant of each of the five themes meets the 7:1, 4.5:1 and 3:1 minimums

#### Scenario: Setting changed while away
- **WHEN** the user changes Increase Contrast in Settings and comes back to the app
- **THEN** the app redraws in the matching variant

### Requirement: Native sheets

Every sheet the app shows over a screen SHALL be the shared sheet. On iOS it MUST be a system sheet: swiping it down dismisses it (unless it must stay open at that moment), on iPad it is centered at the system form or page sheet size, and it uses the system presentation animation. On Android it SHALL be a bottom sheet over a dimmed backdrop, at most 560 pt wide on tablets, that fades in instead of sliding when the system removes animations. The app MUST show at most one sheet at a time: a sheet asked for while another one is shown or still closing SHALL wait until that one is gone, and ⌘/ MUST NOT open the shortcuts sheet while another sheet is shown. A choice made inside a modal (New session's folder, template and model pickers) SHALL open as a screen pushed inside that modal, and a picker inside a sheet SHALL replace the sheet's content with a way back, never as a second sheet. A text field in a sheet MUST stay visible above the on-screen keyboard while it is focused, and the sheet's confirm buttons MUST stay reachable. A sheet with a single height MUST NOT show a grabber.

#### Scenario: Swipe to dismiss

- **WHEN** a sheet that can be closed is open on iOS and the user swipes it down
- **THEN** it closes as with its close button

#### Scenario: A sheet that must stay open

- **WHEN** the close session sheet is closing the session and the user swipes it down
- **THEN** the sheet stays open until the work ends

#### Scenario: Sheets on iPad

- **WHEN** a sheet opens on an iPad
- **THEN** it is centered at the system form or page sheet size instead of spanning the bottom of the window

#### Scenario: One sheet at a time

- **WHEN** the user picks Templates in the session sheet
- **THEN** the session sheet closes and the templates sheet opens once it is gone, never on top of it

#### Scenario: Shortcuts over a sheet

- **WHEN** a sheet is open and the user presses ⌘/
- **THEN** the shortcuts sheet does not open

#### Scenario: Pickers inside New session

- **WHEN** the user taps Browse, See all, Templates or the model row in New session
- **THEN** the picker is pushed inside the New session modal with a back button, and choosing fills the form, which keeps everything typed

#### Scenario: Templates inside the schedule editor

- **WHEN** the user opens templates from the schedule editor
- **THEN** the editor's sheet shows the templates with a way back, and picking one returns to the editor with the text added

#### Scenario: Field above the keyboard

- **WHEN** the user renames the computer, a device or edits a queued prompt in a sheet on an iPhone
- **THEN** the focused field and the sheet's buttons stay visible above the keyboard

#### Scenario: Reduce Motion on Android

- **WHEN** Remove animations is on in Android and a sheet opens
- **THEN** it fades in instead of sliding up

### Requirement: System header material on iOS

On iOS the navigation headers SHALL NOT paint a color of their own: the bar shows the system material (Liquid Glass on iOS 26 and later, the chrome material blur before it), which follows the theme's light or dark scheme, and its title, back button and actions keep the theme's text color, so they stay readable in every theme. The leading tablet sidebar button SHALL be drawn like the trailing actions (no shared glass capsule around it). Android headers keep the theme background.

#### Scenario: Dark theme on iOS

- **WHEN** the dark theme is on and a screen with a header is open on an iPhone
- **THEN** the bar shows the dark system material, not an opaque fill, and its title reads in the theme's text color

#### Scenario: Light theme on iOS

- **WHEN** the Latte theme is on
- **THEN** the bar shows the light system material and the title and back button stay readable

#### Scenario: Android keeps its header

- **WHEN** the app runs on Android
- **THEN** headers keep the theme background color

### Requirement: Cancel and confirm in modals and editors

Every modal screen and editor sheet SHALL give an obvious way to leave it in its top bar. New session SHALL show Cancel at the leading edge and Start at the trailing edge (Start stays disabled until a folder and a profile are set and shows progress while the session starts). Name this device SHALL show Skip at the leading edge and Save at the trailing edge. The pairing screen SHALL show Cancel at the leading edge once a computer is paired, and none on the first launch, which has nowhere to go back to; scanning pairs by itself, so it has no confirm button. The setup guide SHALL show Done at the trailing edge. The schedule, template and queued-prompt editors SHALL show Cancel at the leading edge and Save at the trailing edge of their sheet's top bar, with the title between them, and keep Delete (existing items) in the form. When a modal or an editor has unsaved text (anything typed in New session, a changed device name, an edited schedule, template or queued prompt), leaving it by Cancel, Skip, a swipe, Esc, the Android back button or a tap outside SHALL first ask with Discard Changes (destructive) and Keep Editing; leaving a form with nothing changed, or after Start or Save, MUST NOT ask.

#### Scenario: Cancel a clean New session

- **WHEN** the user opens New session and taps Cancel without typing anything
- **THEN** the modal closes without asking

#### Scenario: Swipe away a New session with text

- **WHEN** the user types a name and a first prompt in New session and swipes the modal down
- **THEN** the system asks to Discard Changes or Keep Editing; Keep Editing leaves the modal open with the text

#### Scenario: Edit a schedule

- **WHEN** the user opens a schedule, changes its prompt and taps outside the sheet or presses Esc
- **THEN** the app asks before discarding; Save in the top bar saves it and closes the sheet without asking

#### Scenario: First pairing

- **WHEN** the app has no paired computer and shows the pairing screen
- **THEN** there is no Cancel in its bar; after a computer is paired, opening pairing again shows Cancel at the leading edge

### Requirement: Launch screen
The iOS launch screen SHALL be a solid color nearly identical to the first screen's background, with no logo or other branding: the light theme's background (`#F3F3F1`) when the phone is in light mode and the dark theme's (`#0D0D0D`) in dark mode. Android keeps its splash with the mark (the system's splash screen API shows an icon anyway).

#### Scenario: Light mode launch
- **WHEN** the app is launched cold with the iPhone in light mode
- **THEN** the launch screen is plain `#F3F3F1`, with no mark, and the first screen appears without a dark flash

#### Scenario: Dark mode launch
- **WHEN** the app is launched cold with the iPhone in dark mode
- **THEN** the launch screen is plain `#0D0D0D`, with no mark

### Requirement: Transient status and inline errors
The app MUST NOT use an alert only to inform or only to report a failure; alerts SHALL remain for confirming a destructive or costly action and for a choice that needs an answer before going on. The failure of a form or panel (New session, Devices, the commit panel, the schedule editor) SHALL show inline in that form. The outcome of a quick action elsewhere (mode, mute, follow, model, queue, session actions, the schedules list, commit / push / pull request done, polishing unavailable) SHALL show in the transient status: one line at the bottom of the screen with a success, failure or neutral icon, an optional action (such as "Open" for a pushed branch or an opened pull request) and a success or error haptic, replaced by a newer one and gone after a few seconds. The transient status, the undo bar and the in-app notice MUST NOT go away on a timer while a screen reader runs (they show a Dismiss button instead) and SHALL be announced to the screen reader on iOS when they appear. The connection banner SHALL be announced when it appears or its text changes. A choice tied to the action the user just took (attach from the camera or the library; how to start in a checkout another session uses) SHALL open the native action sheet on iOS, anchored to its button on iPad; Android keeps its dialog. Loading SHALL show an activity indicator with text that names what loads ("Loading changes…"), never a bare "loading…". A copy action SHALL confirm with a haptic and, on a button, a check icon and "Copied" for a moment; a copy without a button to change (a menu item) SHALL show the transient status. Texts MUST be translated (pt-BR, en-US, es-ES).

#### Scenario: Mute fails
- **WHEN** muting a session from the list fails because the computer is offline
- **THEN** the transient status shows the failure with an error haptic and no alert appears

#### Scenario: Branch pushed
- **WHEN** the push from the changes screen succeeds on a repository without `gh`
- **THEN** the transient status says the branch was pushed, with "Open" for the compare page, and goes away by itself

#### Scenario: Commit fails
- **WHEN** the commit fails because the agent is working
- **THEN** the commit panel shows the reason inline and keeps the message

#### Scenario: Screen reader running
- **WHEN** VoiceOver is on and a session is hidden
- **THEN** "Session hidden · Undo" is announced and stays until the user taps Undo or Dismiss

#### Scenario: Attach on iPad
- **WHEN** the user taps attach in the composer on an iPad
- **THEN** a native action sheet with Take Photo and Choose from Library points at the attach button

#### Scenario: Copy the command
- **WHEN** the user taps "Copy the command" in the setup guide
- **THEN** the button shows a check and "Copied" for a moment, with a haptic, and the command is on the clipboard

#### Scenario: Destructive confirmation
- **WHEN** the user taps Revoke on a device
- **THEN** a confirmation alert still asks before revoking it

### Requirement: Orientation and safe area
On iPhone the app SHALL rotate to portrait and to both landscape orientations (never upside down); on iPad to all four; on Android it SHALL stay in portrait. The layout SHALL follow the window's size, never the device model. Screens, sheets and the bars drawn over them (the transient status, the in-app notice, the report button) SHALL keep their content inside the safe area on every edge, so in landscape nothing sits under the sensor housing or the home indicator, and on iPhone Duo nothing sits under the controls the system places on the side.

#### Scenario: Conversation in landscape
- **WHEN** an iPhone with a Dynamic Island shows a session's conversation and is turned to landscape
- **THEN** the conversation fills the width between the side safe areas, the composer stays above the home indicator, and nothing is drawn under the sensor housing

#### Scenario: Transient status in landscape
- **WHEN** a transient status appears while an iPhone is in landscape
- **THEN** the bar stays inside the safe area on both sides and above the home indicator

#### Scenario: Upside down
- **WHEN** an iPhone is held upside down
- **THEN** the app keeps its last orientation

### Requirement: Pointer effect on controls
On iPadOS with a trackpad or mouse, every control that acts on a tap SHALL show the system pointer effect while the pointer is over it, shaped to the control's corners. Disabled controls, the dimmed backdrop behind a sheet or a sliding pane, and content that only reacts to a long press MUST NOT show it.

#### Scenario: Settings row under the pointer
- **WHEN** the pointer moves over a row in Settings, a button, a chip or an item of a sheet
- **THEN** the system highlights it, as it does a system button

#### Scenario: Disabled control
- **WHEN** the pointer moves over a disabled button
- **THEN** no pointer effect is shown

#### Scenario: Backdrop
- **WHEN** the pointer moves over the dimmed area beside the sliding session list
- **THEN** no pointer effect covers the window

### Requirement: Single window on iPad
The iPad app SHALL open in one window and MUST NOT offer a second one (no New Window and no dragging a session into a window of its own): the app runs one runtime, one navigation stack and one encrypted connection per computer, which a second window would have to duplicate. Split View, Slide Over and Stage Manager SHALL still resize that window, and the layout SHALL follow it.

#### Scenario: Two apps side by side
- **WHEN** the user puts Remote Harness beside another app in Split View
- **THEN** Remote Harness lays itself out for its share of the screen, and the system offers no second Remote Harness window

### Requirement: Session name on screens inside a session
The screens opened from a session (its terminal, its changes and a subagent's transcript) SHALL show, in the navigation bar, the screen's name with the session's title on a second, quieter line, so the bar says which session is on screen after ⌘↑/⌘↓ or a return to the app. A session without a title SHALL show the generic session name. Where the two lines do not fit the bar at the current text size (an iPhone in landscape, the largest text sizes), the bar SHALL show one line instead, the screen's name, a middle dot and the session's title, truncated at the end; neither form MAY be clipped. A screen reader SHALL hear the title as a header with both names.

#### Scenario: Terminal of a session
- **WHEN** the user opens the terminal of the session titled "fix login"
- **THEN** the navigation bar shows "Terminal" with "fix login" under it

#### Scenario: Terminal after moving to the next session
- **WHEN** on a phone the user presses ⌘↓ in a conversation and then ⌘T
- **THEN** the terminal's bar shows, under "Terminal", the title of the session ⌘↓ moved to

#### Scenario: iPhone in landscape
- **WHEN** an iPhone in landscape shows a session's changes
- **THEN** the bar shows one line, "Changes · " followed by the session's title

### Requirement: Unknown links
A link into the app whose path matches no screen SHALL open the session list (and, without a paired computer, the pairing screen the list leads to), never a screen saying the route is unmatched.

#### Scenario: Stale link
- **WHEN** the user opens a `remoteharness://` link to a path the app does not have
- **THEN** the session list is shown
