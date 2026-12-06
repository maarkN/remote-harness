## MODIFIED Requirements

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

## ADDED Requirements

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
