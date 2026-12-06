## ADDED Requirements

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
