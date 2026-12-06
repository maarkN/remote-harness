## MODIFIED Requirements

### Requirement: Flat list with filter chips
The list SHALL show every session that matches the current filter in one flat list, ordered by the chosen sort: **Recent** (default; newest `updatedAt` first, regardless of state) or **By state** (waiting first, then running, idle and ended, newest first inside each state). The sort SHALL be a ghost chip at the end of the filter row ("Recent ▾" / "By state ▾") that toggles on tap and is remembered on the device. Above the list the app SHALL show filter chips: `all` and one chip per profile (only when there is more than one profile), then `active` and `ended`; the selected chip is filled with the accent. The machine line's running and waiting counts SHALL apply two more state filters, `running` and `waiting` (only sessions in that state), which replace the `active` or `ended` chip while applied and count as filtering. A search box SHALL still filter by title and folder.

#### Scenario: Profile chip
- **WHEN** the user taps the "Work" chip
- **THEN** only the sessions of the Work profile remain, with no group header

#### Scenario: Single profile
- **WHEN** the daemon lists one profile
- **THEN** no profile chips are shown, only `active` and `ended`

#### Scenario: Recency by default
- **WHEN** an idle session was updated after a waiting one
- **THEN** the idle session is listed first and the waiting one keeps its accent border below it

#### Scenario: Back to the state order
- **WHEN** the user taps the sort chip
- **THEN** the list reorders waiting first and the chip reads "By state ▾", also after relaunching the app

#### Scenario: Waiting filter from the count
- **WHEN** the `waiting` filter is applied from the machine line
- **THEN** only waiting sessions are listed, neither the Active nor the Ended chip is selected, and the compact bar's filters button shows its dot

### Requirement: Header and machine line
The list screen header SHALL show "Sessions" as its title, with no product mark (the mark stays on the app icon, the launch screen and the Dynamic Island). On regular width (the sidebar header on wide screens) it SHALL keep both the new-session and settings actions on the right. On compact width on iOS (iPhone) the list SHALL use the system navigation header instead: a large title "Sessions" that collapses into the bar on scroll, the system material behind it, settings and filters on the trailing edge (the filters icon filled while a filter is on, opening the filters sheet), and a bottom toolbar with the search field and a New session button (`square.and.pencil`), as in Mail and Notes; the search field moves into the bar on iOS versions before 26. The machine line, the filter chips, the waiting strip and the banners SHALL scroll with the list under the large title. Cmd+K and Cmd+F SHALL focus that search field. On compact width on Android the list SHALL draw the header itself as the first row of its collapsing header (the stack's navigation header is hidden there and the list keeps the top safe area) and it SHALL show only the settings action; the new-session action instead appears as a floating action button over the list (see "New session floating action button"). Under the header a machine line SHALL show, on its first line, the computer switcher (a connection dot — success when connected, danger when the token was rejected, warning otherwise —, the machine name and a chevron), "via relay" when that is the path, the number of sessions in the list and — only the parts that are non-zero — the number running and the number waiting. A second line below SHALL show, only when non-zero, the number of background tasks and running subagents across the list ("+N tasks") and, when at least one agent is known, the number of distinct agents and, when any has a running session, how many; with neither, there is no second line. The switcher SHALL keep a minimum width, stay tappable and never be drawn under another part: when the first line runs out of width its counts wrap to a new line, and the machine name is cut with an ellipsis only when the switcher alone is wider than the line. Tapping the running count SHALL toggle the `running` filter and tapping the waiting count the `waiting` filter (see "Flat list with filter chips"); the count of the applied filter is shown in the accent color.

#### Scenario: Connected
- **WHEN** the app is connected to "MacBook Pro" and the list shows 7 sessions, 3 running, 1 waiting, all Claude Code
- **THEN** the machine line reads "● MacBook Pro ▾ · 7 sessions · 3 running · 1 waiting", with "1 agent · 1 running" on the line below

#### Scenario: Long name and many counts on a narrow phone
- **WHEN** the active computer has a long name, 52 sessions, running and waiting sessions, background tasks and two agents, on an iPhone SE in es-ES
- **THEN** the switcher shows its dot, the start of the name and the chevron, the counts that do not fit move to the next line, and no text overlaps or is cut at the right edge

#### Scenario: Nothing running or waiting
- **WHEN** every session in the list is idle or ended
- **THEN** the machine line shows the session count with no running or waiting part

#### Scenario: Tap the running count
- **WHEN** the user taps "3 running" in the machine line
- **THEN** the list shows only the 3 running sessions and "3 running" turns to the accent color; tapping it again shows every session

#### Scenario: Tap the waiting count
- **WHEN** the user taps "1 waiting" in the machine line
- **THEN** the list shows only the waiting session

#### Scenario: Compact header has no new-session icon
- **WHEN** the session list shows in compact width on an Android phone
- **THEN** its header shows only the settings action, and a floating action button opens a new session instead

#### Scenario: Native header on iPhone
- **WHEN** the session list shows on an iPhone and the user scrolls it down
- **THEN** the large title "Sessions" collapses into the bar, settings and filters stay on the right, and the bottom toolbar keeps the search field and the New session button; there is no floating action button

#### Scenario: Search shortcut on iPhone
- **WHEN** a hardware keyboard is attached to an iPhone and the user presses Cmd+K
- **THEN** the search field of the bottom toolbar takes the focus

#### Scenario: Regular width keeps the header action
- **WHEN** the session list shows as the sidebar on regular width (iPad, wide Split View)
- **THEN** its header keeps both the new-session and settings actions, and no floating action button is shown

### Requirement: Row anatomy
Each row SHALL show: the agent badge (20 pt rounded square in the agent's fixed color with its two-letter code), the title and the relative time on the first line; the folder, the branch (`⎇`), a `worktree` hint when the folder is under `.claude/worktrees`, and the shared-checkout warning on the second line; the state pill, each state with its own symbol and label so none relies on color: waiting ("waiting for you", an hourglass with a clock, in the accent, the only state drawn in it), running ("working", a spinning arc, neutral: the text color on the raised surface with an outline, still under Reduce Motion), idle (a double check, success) and ended (a folder with a check, muted, outline only), the pending-permission badge, a plain `read-only` pill, the profile tag (name in the profile color), a muted glyph when the session or its profile is muted, the subagents' state icons (see the `subagents` capability) and the background-tasks pill on the third line, with a chevron at the end, in both list densities. A waiting row SHALL have the accent border; a selected row (the sidebar on regular width) SHALL have the raised surface and a muted border, keeping the accent border when it also waits; the row with the hardware keyboard's focus SHALL have a border in the text color. The pinned, following and draft markers SHALL be muted, never in the accent. The agent color MUST NOT change with the state.

#### Scenario: Waiting Claude Code session
- **WHEN** a Claude Code session of the Work profile waits for a permission in a worktree
- **THEN** its row shows the `cl` badge, the title, "4 min", the folder, the branch, "worktree", the accent border, the "waiting for you" pill with the hourglass and "Work" in the profile color

#### Scenario: Muted session with subagents
- **WHEN** a muted session has two subagents
- **THEN** the third line shows the muted glyph and two subagent icons

#### Scenario: States without color
- **WHEN** the phone shows the list in grayscale (Color Filters) with a working, a waiting, an idle and an ended session
- **THEN** each pill still differs by its symbol (spinning arc, hourglass, double check, folder) and its label

#### Scenario: Selected waiting row
- **WHEN** on an iPad the open session in the sidebar is waiting for a permission
- **THEN** its row has the raised background and the accent border, and the other rows keep their own borders

### Requirement: Waiting strip
When at least one session is waiting for the user (a pending permission request of a session that has not ended, or a controllable session in the `waiting` state), the list screen SHALL pin a strip above the list. Its items are ordered oldest first. Each item SHALL show its agent badge, session title, profile tag and `Tool · argument`, and the answer buttons (Deny, Always, Allow) for a tool permission, or a status line ("has a question", "plan ready for review", "waiting for you") with an Open button for questions, plans and sessions without a request. With one item the strip SHALL show it with the header "WAITING FOR YOU · 1" and the elapsed time since the item, updated every second. With two or more items the strip SHALL be drawn as a deck: one item in front (the oldest at first) with one card edge peeking below it for two items and two edges for three or more, and in the header, instead of the session count, a counter "n/N ›" with the front item's position among the N items, next to the front item's elapsed time. Tapping the counter SHALL bring the next item to the front, and the first again after the last; swiping the front card to the left SHALL bring the next item and to the right the previous one. When the front item is answered or resolved elsewhere, the item that takes its place SHALL come forward with a short animation, or the previous one when it was the last. With Reduce Motion the deck SHALL not animate nor follow the finger. The counter SHALL be a button announced with its position (e.g. "2 of 3") and a hint that it shows the next one, and moving through the deck SHALL announce the new position and the session's title. The strip SHALL be drawn in the accent (its header, border and card edges), the color of a session that waits for the user. The strip MUST NOT change the order of the list, and the waiting row keeps its accent border. Read-only sessions without a request and requests of ended sessions MUST NOT appear in it.

#### Scenario: One Bash permission pending
- **WHEN** one session waits for `Bash · gh pr create --fill`
- **THEN** the strip shows "WAITING FOR YOU · 1", the elapsed time, the session's badge, title and profile, "Bash · gh pr create --fill" and Deny / Always / Allow, with no card edge and no counter

#### Scenario: Two sessions waiting
- **WHEN** a second session asks a question while the first permission is still pending
- **THEN** the strip shows the first permission in front with one card edge below it and "1/2 ›" in the header, and the permission stays answerable

#### Scenario: Move through the deck
- **WHEN** three items wait and the user taps "1/3 ›", then swipes the front card to the right
- **THEN** the second item comes to the front with "2/3 ›", and the swipe brings the first back with "1/3 ›"

#### Scenario: Answer from the deck
- **WHEN** three items wait, the second is in front and the user taps Allow on it
- **THEN** the third item comes forward with an animation and the counter reads "2/2 ›"

#### Scenario: Reduce Motion
- **WHEN** Reduce Motion is on and the user answers the front item
- **THEN** the next item replaces it without animation

#### Scenario: Nothing waiting
- **WHEN** the last pending request is resolved
- **THEN** the strip disappears and the list keeps its order

#### Scenario: Read-only session marked waiting
- **WHEN** an older daemon reports a read-only session as `waiting` with no pending request
- **THEN** the strip does not show it

### Requirement: Collapsing header on scroll
On compact width on Android, scrolling the session list down SHALL collapse the title row ("Sessions", settings), the machine line and the filter chip row into a compact bar — the search field, a filters button that shows a dot when a filter is active (`isFiltering`) and the settings button — animated on the UI thread (`react-native-reanimated`) with no layout jump and within the safe area. Scrolling up by any amount, or the list being at its top, SHALL restore the full header. The animation SHALL be skipped (an immediate switch, no tween or slide) when the OS "Reduce Motion" setting is on. The filters button SHALL open a sheet with the same filter chips as the full header's row (profile chips when there is more than one profile, Active, Ended, the sort chip), so every filter stays reachable from the compact bar; settings and the new-session floating action button stay reachable while collapsed. On regular width (the sidebar) the header SHALL NOT collapse; it always shows in full. On iPhone the system large title collapses instead (see "Header and machine line").

#### Scenario: Scroll down
- **WHEN** the user scrolls the session list down on an Android phone
- **THEN** the title row, machine line and filter chips give way to a compact bar with the search field, the filters button and the settings button

#### Scenario: Mark slides into the compact bar
- **WHEN** the header collapses with Reduce Motion off
- **THEN** no mark moves or fades in: the title row has none, and the compact bar starts with the search field

#### Scenario: Scroll up restores the header
- **WHEN** the user scrolls up, even slightly, while the compact bar shows
- **THEN** the full header (title row, machine line and filter chips) reappears

#### Scenario: Reduce Motion
- **WHEN** the device has Reduce Motion on
- **THEN** the header switches between full and compact with no animated transition

#### Scenario: Filters from the compact bar
- **WHEN** the user taps the filters button while a profile filter is active
- **THEN** the button shows a dot and the sheet opens with that profile's chip selected, matching the full header

#### Scenario: Settings while collapsed
- **WHEN** the user taps the settings button in the compact bar
- **THEN** the settings screen opens

#### Scenario: Regular width never collapses
- **WHEN** the session list shows as the sidebar on regular width
- **THEN** the header stays fully expanded regardless of scroll position
