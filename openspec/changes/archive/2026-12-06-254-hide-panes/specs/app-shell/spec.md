## MODIFIED Requirements

### Requirement: Tablet layout
The app SHALL lay itself out by window width (points on iOS, dp on Android): below 700 the phone layout (one pane; Split View one third and Slide Over included); from 700 to 1099 two columns, the session list (340 wide) beside the conversation, with the inspector opening as a side sheet from a header button; from 1100 three columns, the list, the conversation (content at most 760 wide, the permission card and the queue sharing that width) and the inspector (320 wide by default). In the two-column class in portrait, the list SHALL instead slide over the dimmed conversation, opening on its own while no session is open and closing when one is picked. On the list and on a session's conversation, at every width from 700, a sidebar button (a panel icon) SHALL sit at the leading edge of the header: in portrait it slides the list over the conversation, otherwise it hides or shows the list's column; the session header's inspector button SHALL open or close the side sheet on two columns and hide or show the third column on three, and the inspector itself SHALL offer the same. A hidden column SHALL give its width to the conversation, keep its state (search, filters, scroll) for when it comes back, and stay hidden across launches on that device until it is shown again. ⌃⌘S SHALL toggle the list and ⌥⌘I the inspector (no inspector shortcut on Android, which has no Option key), both listed in the ⌘/ sheet. The buttons' labels say whether they show or hide. The inspector SHALL have the tabs **Terminal** (the live mirror of the pane), **Subagents** (with the count in the tab, the same rows as the subagents sheet) and **Details** (the same rows as the session details sheet), SHALL be resizable between 280 and 420 by dragging its edge, and SHALL remember its tab and width while the app runs. All texts MUST be translated.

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

#### Scenario: Resize the inspector
- **WHEN** the user drags the inspector's edge 200 points to the left from its default width
- **THEN** the inspector is 420 wide, its maximum
