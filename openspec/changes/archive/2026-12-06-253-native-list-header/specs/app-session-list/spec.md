## MODIFIED Requirements

### Requirement: Header and machine line
The list screen header SHALL show the product mark (22 pt, accent) followed by "Sessions". On regular width (the sidebar header on wide screens) it SHALL keep both the new-session and settings actions on the right. On compact width on iOS (iPhone) the list SHALL use the system navigation header instead: a large title "Sessions" that collapses into the bar on scroll, the system material behind it, settings and filters on the trailing edge (the filters icon filled while a filter is on, opening the filters sheet), and a bottom toolbar with the search field and a New session button (`square.and.pencil`), as in Mail and Notes; the search field moves into the bar on iOS versions before 26. The machine line, the filter chips, the waiting strip and the banners SHALL scroll with the list under the large title. Cmd+K and Cmd+F SHALL focus that search field. On compact width on Android the list SHALL draw the header itself as the first row of its collapsing header (the stack's navigation header is hidden there and the list keeps the top safe area) and it SHALL show only the settings action; the new-session action instead appears as a floating action button over the list (see "New session floating action button"). Under the header a machine line SHALL show, on its first line, the computer switcher (a connection dot — success when connected, danger when the token was rejected, warning otherwise —, the machine name and a chevron), "via relay" when that is the path, the number of sessions in the list and — only the parts that are non-zero — the number running and the number waiting. A second line below SHALL show, only when non-zero, the number of background tasks and running subagents across the list ("+N tasks") and, when at least one agent is known, the number of distinct agents and, when any has a running session, how many; with neither, there is no second line. The switcher SHALL keep a minimum width, stay tappable and never be drawn under another part: when the first line runs out of width its counts wrap to a new line, and the machine name is cut with an ellipsis only when the switcher alone is wider than the line. Tapping the running count SHALL toggle the `running` filter and tapping the waiting count the `waiting` filter (see "Flat list with filter chips"); the count of the applied filter is shown in the accent color.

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

### Requirement: New session floating action button
On compact width on Android, a floating action button SHALL float over the bottom-right of the session list, inside the safe area, with an accessible label for "New session"; tapping it SHALL open the new-session screen and give the same selection haptic as the app's other primary actions. The list's bottom padding SHALL be large enough that the button never covers its last row. The Cmd+N keyboard shortcut SHALL keep opening the new-session screen independently of the button. On iOS there is no floating action button: New session lives in the bottom toolbar (see "Header and machine line").

#### Scenario: Tapping the floating action button
- **WHEN** the user taps the floating action button on the compact session list on Android
- **THEN** the new-session screen opens, the same as tapping the old header icon did

#### Scenario: Last row stays reachable
- **WHEN** the session list is scrolled to its end
- **THEN** the last row is fully visible above the floating action button, not covered by it

### Requirement: Collapsing header on scroll
On compact width on Android, scrolling the session list down SHALL collapse the title row (mark, "Sessions", settings), the machine line and the filter chip row into a compact bar — the mark, the search field, a filters button that shows a dot when a filter is active (`isFiltering`) and the settings button — animated on the UI thread (`react-native-reanimated`) with no layout jump and within the safe area. The mark SHALL be a single glyph that moves continuously (sliding and shrinking from 22 to 18 pt) from its place in the title row to its place in the compact bar, and back when the header is restored. Scrolling up by any amount, or the list being at its top, SHALL restore the full header. The animation SHALL be skipped (an immediate switch, no tween or slide) when the OS "Reduce Motion" setting is on. The filters button SHALL open a sheet with the same filter chips as the full header's row (profile chips when there is more than one profile, Active, Ended, the sort chip), so every filter stays reachable from the compact bar; settings and the new-session floating action button stay reachable while collapsed. On regular width (the sidebar) the header SHALL NOT collapse; it always shows in full. On iPhone the system large title collapses instead (see "Header and machine line").

#### Scenario: Scroll down
- **WHEN** the user scrolls the session list down on an Android phone
- **THEN** the title row, machine line and filter chips give way to a compact bar with the mark, the search field, the filters button and the settings button, and no second row with the mark remains

#### Scenario: Mark slides into the compact bar
- **WHEN** the header collapses with Reduce Motion off
- **THEN** the mark moves continuously from beside "Sessions" to the compact bar's left edge instead of a second mark fading in

#### Scenario: Scroll up restores the header
- **WHEN** the user scrolls up, even slightly, while the compact bar shows
- **THEN** the full header (title row, machine line and filter chips) reappears and the mark slides back beside "Sessions"

#### Scenario: Reduce Motion
- **WHEN** the device has Reduce Motion on
- **THEN** the header switches between full and compact with no animated transition and the mark jumps to its place without sliding

#### Scenario: Filters from the compact bar
- **WHEN** the user taps the filters button while a profile filter is active
- **THEN** the button shows a dot and the sheet opens with that profile's chip selected, matching the full header

#### Scenario: Settings while collapsed
- **WHEN** the user taps the settings button in the compact bar
- **THEN** the settings screen opens

#### Scenario: Regular width never collapses
- **WHEN** the session list shows as the sidebar on regular width
- **THEN** the header stays fully expanded regardless of scroll position
