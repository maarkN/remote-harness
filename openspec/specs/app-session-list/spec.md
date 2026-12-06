# app-session-list Specification

## Purpose
Shows in the app all sessions of the configured profiles, with real-time state, and leads to the session screen.

## Requirements

### Requirement: Real-time updates
The list SHALL reflect `session.updated` and `session.removed` without reloading the screen.

#### Scenario: Session finishes
- **WHEN** a session goes from `running` to `idle`
- **THEN** the badge changes in the list without user action

### Requirement: Read-only
Sessions with `controllable: false` SHALL show a "read-only" badge.

#### Scenario: Session outside tmux
- **WHEN** the session has no pane
- **THEN** it appears with a "read-only" badge

### Requirement: Empty state
With no sessions, the screen SHALL show a primary **New Session** button that opens New session and, under it as the other way, instructions to start one on the computer with the launchers (`claudin`, `drclaude` or the profiles' aliases).

#### Scenario: No sessions
- **WHEN** the snapshot is empty
- **THEN** the screen shows New Session first and the launcher usage instructions under it

#### Scenario: New session from the empty list
- **WHEN** the user taps New Session on the empty list
- **THEN** New session opens

### Requirement: Shared checkout in the list
Each session row SHALL show the branch of its checkout next to the directory, and a live session that shares its checkout with other live sessions SHALL show "shared checkout (N)" in the warning color on the same line.

#### Scenario: Two sessions in the same checkout
- **WHEN** two live sessions have the same `checkout.root`
- **THEN** both rows show "shared checkout (1)"

#### Scenario: Ended session
- **WHEN** one of them ends
- **THEN** the warning disappears from the other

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

### Requirement: Relative time
Every session row and the recent-directories list SHALL show a compact relative time of the last activity: "now" under 45 seconds, then minutes ("2 min"), hours ("2 h"), "yesterday" for one day and days ("3 d"), translated.

#### Scenario: Yesterday
- **WHEN** a session's last activity was 26 hours ago
- **THEN** its row shows "yesterday" (pt-BR "ontem", es-ES "ayer")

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

### Requirement: Swipe actions and action sheet
Each session row SHALL support swipe actions: swipe left reveals **More** and **Close** (danger; **Hide** for read-only sessions); swipe right reveals **Mute** / **Unmute** (accent) and **Pin** / **Unpin**. The row SHALL follow the finger and MAY be dragged past the revealed buttons. A swipe that is released before the full-swipe distance SHALL only reveal the buttons (or close the row again) and never run an action, also while the row animates open or closed. The full-swipe distance SHALL be half the row's width and never less than the revealed buttons plus 24 pt, so a row resting open never reaches it. Releasing the finger past that distance SHALL run the outermost action of that side (Mute / Unmute on the right swipe, Close or Hide on the left swipe) and close the row; while the drag is past the distance, the outermost action SHALL stretch to fill the space. The phone SHALL vibrate when the drag crosses the full-swipe distance (and lightly when it goes back under it), before the finger is lifted. Only one row MAY be open at a time, and tapping elsewhere or scrolling closes it. **More** and, on Android, a long press SHALL open the session's action sheet; on iOS a long press (or a secondary click with a trackpad) SHALL show the native context menu with the same items: Resume (read-only), Mute / Unmute, Pin to top / Unpin, Follow / Stop following the live status (when the daemon can follow), Copy folder path, Hide from list (read-only), and the destructive ones last, marked destructive: Close session (controllable), Clean up worktree (when the session's folder is a worktree, with its path and change count). Close SHALL open a confirmation sheet that explains the graceful sequence, warns more strongly when the session is running or waiting, and offers the worktree cleanup with its outcomes; "Discard" requires a second confirmation. The session screen's More options menu SHALL also offer Close session.

#### Scenario: Swipe to close
- **WHEN** the user drags a running session to the left past half the row's width and lifts the finger
- **THEN** the phone vibrates as the drag crosses the distance, and on release the close confirmation opens with the stronger warning

#### Scenario: Short swipe only reveals the buttons
- **WHEN** the user drags a row about 80 pt to the right, or flicks it, and lifts the finger
- **THEN** the row springs open showing Mute and Pin, and the session is not muted

#### Scenario: Short swipe on a read-only session
- **WHEN** the user drags a read-only session a short way to the left and lifts the finger
- **THEN** the row springs open showing More and Hide, and the session stays in the list

#### Scenario: Back under the distance before releasing
- **WHEN** the user drags past the full-swipe distance, moves back under it and lifts the finger
- **THEN** no action runs and the row rests open with its buttons

#### Scenario: Swipe to mute
- **WHEN** the user swipes a row to the right and taps Mute
- **THEN** the session is muted (the row shows the muted glyph) and the row closes

#### Scenario: Read-only session
- **WHEN** the user long-presses a read-only session
- **THEN** the menu offers Resume and Hide from list instead of Close session

#### Scenario: Context menu on iOS
- **WHEN** the user touches and holds a live session on an iPhone, or secondary-clicks it with a trackpad on an iPad
- **THEN** the system context menu shows Mute, Pin to top, Copy folder path and, last and in red, Close session; a tap on the row still opens the session

#### Scenario: Close with a dirty worktree
- **WHEN** the user closes a session whose worktree has 2 modified files and 3 unpushed commits and ticks "Also delete the worktree"
- **THEN** the sheet shows both counts and offers "Commit & push, then delete", "Discard changes and delete…" (with a second confirmation) and "Keep the worktree, just close"

### Requirement: Pinned and hidden sessions
Pinned sessions SHALL appear first in the list, in the chosen order among themselves; hidden sessions SHALL leave the list until they become live again (controllable and not ended), which also clears the hidden flag. Both are stored on the device. While some session is hidden, the filter chips (in the header row and the filters sheet) SHALL offer **Hidden** with their count, listing only the hidden sessions; there a hidden session offers **Show in list** (menu, action sheet, swipe and screen reader action) instead of Hide, which clears the flag and says "Back in the list". Hiding a session (a full swipe, the Hide button or Hide from list in the action sheet) SHALL show "Session hidden" with **Undo** at the bottom of the list for 5 seconds, announced to screen readers; Undo SHALL bring the session back where it was. Hiding another session replaces the bar with the newer one.

#### Scenario: Pin
- **WHEN** the user pins an idle session while the list is sorted by recency
- **THEN** it moves to the top and stays there after relaunching the app

#### Scenario: Hidden session resumed on the computer
- **WHEN** a hidden ended session becomes controllable again
- **THEN** it reappears in the list

#### Scenario: Undo a hide
- **WHEN** the user hides a read-only session with a full swipe and taps Undo within 5 seconds
- **THEN** the session is back in the list and stays there after relaunching the app

#### Scenario: Undo expires
- **WHEN** the user hides a session and does nothing for 5 seconds
- **THEN** the bar goes away and the session stays hidden

#### Scenario: Bring back a hidden session
- **WHEN** the user opens Filters, taps Hidden (1) and picks Show in list on the hidden session
- **THEN** the session is back in the list once the filter is off, and the Hidden chip goes away

### Requirement: Draft marker
A session row SHALL show a `Draft:` line with the start of the session's draft (whitespace collapsed, cut at 60 characters with an ellipsis), or the number of photos when the draft has no text. The line MUST be translated and readable by screen readers, and MUST disappear when the draft is sent or discarded.

#### Scenario: Row with a draft
- **WHEN** a session has the draft "fix the failing test in parser.ts"
- **THEN** its row shows "Draft: fix the failing test in parser.ts"

#### Scenario: Draft sent
- **WHEN** the draft is sent
- **THEN** the row no longer shows the line

### Requirement: Worktree cleanup failure
When the worktree step of closing a session (or of cleaning up an ended session's worktree) fails, the close sheet SHALL stay open and show the daemon's message with two actions: **Retry** and **Keep the worktree**. Retry SHALL repeat only the worktree cleanup with the same action when the session already ended, and the whole close otherwise. Keep the worktree SHALL close the sheet without further requests. Texts MUST be translated.

#### Scenario: Close went through, removal failed
- **WHEN** the user closes a session with "Close and delete the worktree" and the session ends but the removal fails with "the worktree is locked by a running process (pid 4242)"
- **THEN** the sheet shows that message with Retry and Keep the worktree, and Retry sends `worktree.cleanup` with `delete`

#### Scenario: Keep
- **WHEN** the user taps Keep the worktree after a failure
- **THEN** the sheet closes and the worktree stays

### Requirement: New session floating action button
On compact width on Android, a floating action button SHALL float over the bottom-right of the session list, inside the safe area, with an accessible label for "New session"; tapping it SHALL open the new-session screen and give the same selection haptic as the app's other primary actions. The list's bottom padding SHALL be large enough that the button never covers its last row. The Cmd+N keyboard shortcut SHALL keep opening the new-session screen independently of the button. On iOS there is no floating action button: New session lives in the bottom toolbar (see "Header and machine line").

#### Scenario: Tapping the floating action button
- **WHEN** the user taps the floating action button on the compact session list on Android
- **THEN** the new-session screen opens, the same as tapping the old header icon did

#### Scenario: Last row stays reachable
- **WHEN** the session list is scrolled to its end
- **THEN** the last row is fully visible above the floating action button, not covered by it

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

### Requirement: Unreachable computer state
While the client is `reconnecting` and `unreachable` (the computer answered no connection attempt at all — distinct from a token rejection and from a brief reconnect that never reached `unreachable`) and there is nothing live to show, the session list SHALL show a checklist of what to check instead of an empty list: the computer is on and awake, the daemon is running on it, and both the computer and this phone are online. It SHALL offer **Try again** (retries immediately, skipping the backoff wait) and a link to the troubleshooting guide, plus an indicator that the app keeps retrying by itself. The iPad detail pane SHALL show the same checklist instead of its "select a session" empty state under the same condition. When a session snapshot from an earlier successful fetch is still available, the list SHALL keep showing it instead, with a compact "offline list from {{time}}" notice and a **Try again** action above it in place of the full checklist. The state SHALL disappear by itself as soon as the connection opens. All labels MUST be translated and use theme tokens only.

#### Scenario: Nothing cached and unreachable
- **WHEN** the client is `reconnecting` and `unreachable` and no sessions snapshot has ever been fetched
- **THEN** the list shows the checklist with Try again and the troubleshooting link, instead of an empty list

#### Scenario: Stale list kept visible
- **WHEN** the client is `reconnecting` and `unreachable` but a sessions snapshot was already fetched earlier
- **THEN** those sessions stay visible, with a compact "offline list from {{time}}" notice and Try again above them

#### Scenario: Not shown for a token rejection
- **WHEN** the client's status is `unauthorized`
- **THEN** neither the checklist nor the compact notice is shown, even if the computer was unreachable moments before

#### Scenario: Not shown during a brief reconnect
- **WHEN** the connection drops and reopens within the backoff window without ever being counted `unreachable`
- **THEN** neither the checklist nor the compact notice appears

#### Scenario: iPad detail pane
- **WHEN** no session is selected on a regular-width layout and the client is `reconnecting` and `unreachable`
- **THEN** the detail pane shows the same checklist instead of "Select a session"

#### Scenario: Disappears on reconnect
- **WHEN** the connection opens again
- **THEN** the checklist or the compact notice is gone immediately

### Requirement: List density
The session list SHALL offer two densities, remembered on the device: **Compact** (the default), whose rows follow the row anatomy, and **Expanded**, whose rows add, under the folder line, the session's last activity: an icon telling a prompt, a reply or a tool call apart, its text in up to two lines (ellipsized) and its relative time. A row without a known last activity SHALL look the same in both densities. The density SHALL be switched from a ghost chip after the sort chip (also in the compact bar's filters sheet), next to the list it changes; Settings → Appearance MUST NOT offer it; every label MUST be translated (pt-BR, en-US, es-ES) and the preview line SHALL have an accessibility label naming its kind.

#### Scenario: Expanded row
- **WHEN** the density is Expanded and a session's last activity is the reply "Raised the pool to 20" two minutes ago
- **THEN** its row shows, under the folder line, the reply icon, "Raised the pool to 20" and "2 min"

#### Scenario: Compact by default
- **WHEN** the app starts for the first time
- **THEN** the list is Compact and no row shows a preview line

#### Scenario: Remembered
- **WHEN** the user switches to Expanded and restarts the app
- **THEN** the list is still Expanded

#### Scenario: Older daemon
- **WHEN** the density is Expanded and the computer's daemon does not send `lastActivity`
- **THEN** the rows look like Compact rows

### Requirement: Search inside conversations
The session search box SHALL also search inside conversations. When the query has at least one word, the list SHALL show, below the sessions that match it, an **In conversations** section with the entries whose searchable text contains every word of the query as a whole word, case- and accent-insensitive. Each hit SHALL show the session title, the kind of entry (prompt, reply, thinking, tool, tool output, system), its relative time and a snippet with the matched words highlighted and an ellipsis where the snippet is cut. The hits of the device's history cache SHALL appear first, as soon as the cache answers; the daemon's `transcript.search` hits SHALL then be added below them, leaving out hits already listed (same session and entry key), and a "More results" row SHALL load the daemon's next page while it has one. When the computer cannot be reached, only the cache SHALL be searched and the section MUST say that the results come from this device only. Hits SHALL follow the profile and state filters (hidden sessions included: the search is explicit), and hits of sessions the computer no longer reports are left out. Tapping a hit SHALL open the session at that entry (see "Find in conversation"). The search placeholder SHALL say that it searches sessions and conversations, and every label MUST be translated.

#### Scenario: Cache first, daemon after
- **WHEN** the user types "connection pool", the cache has one matching reply and the daemon answers with that reply and an older prompt of another session
- **THEN** the section lists the cached reply first and then the older prompt, and the reply is listed once

#### Scenario: Highlighted snippet
- **WHEN** a hit's entry reads "Raise the connection pool to 20" and the query is "pool"
- **THEN** its snippet shows the text with "pool" highlighted

#### Scenario: Offline search
- **WHEN** the computer is unreachable and the user searches for a word of a cached conversation
- **THEN** the cached hit is listed and the section says the results come from this device only

#### Scenario: Open at the entry
- **WHEN** the user taps a hit of an old prompt
- **THEN** the session opens scrolled to that prompt, outlined, with the find bar open on the query

#### Scenario: Filters apply
- **WHEN** the `ended` chip is selected and the query matches entries of a running and an ended session
- **THEN** only the ended session's hits are listed

### Requirement: Session list with a screen reader

A session card SHALL be announced as a button, with a selected state when it is the session open in the detail pane. Every action of its swipe sides (Mute or Unmute, Pin or Unpin, Close or Hide) SHALL also be a VoiceOver/TalkBack action of the card with the same label, and "More actions" SHALL open the same sheet as a long press; "Subagents" stays an action when the session has subagents. The computer switcher SHALL say the connection state in its label, and its dot MUST differ by shape (filled when connected, hollow otherwise), not by color alone. The running and waiting counters SHALL be buttons with a selected state while they filter the list, shown with more than color (an underline). The filters button's label SHALL say when a filter is on. Decorative glyphs on the card (the worktree house, the dropdown triangle of the sort chip) MUST NOT be read aloud.

#### Scenario: Close from the actions rotor
- **WHEN** VoiceOver is on, the user focuses a running session's card, picks "Close" in the actions rotor and double-taps
- **THEN** the close confirmation opens as with a full swipe

#### Scenario: More actions
- **WHEN** the user picks "More actions" on a card
- **THEN** the session's action sheet opens, with Follow live status and Copy folder path among its items

#### Scenario: Selected session on iPad
- **WHEN** a session is open in the detail pane and VoiceOver focuses its card in the sidebar
- **THEN** it announces the card as selected

#### Scenario: Disconnected computer
- **WHEN** the connection drops and VoiceOver focuses the computer switcher
- **THEN** it reads the computer's name and "reconnecting" (or the current state), and the dot is drawn hollow

#### Scenario: Filters on
- **WHEN** a state filter is on and VoiceOver focuses the filters button
- **THEN** it reads "Filters, on"
