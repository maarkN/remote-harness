## ADDED Requirements

### Requirement: Native menus in the session screen

On iOS the permission mode selector SHALL be a pop-up button: tapping the mode pill shows the system menu with the selectable modes and a checkmark on the current one; choosing Auto still asks for confirmation first, and the pill is dimmed and inert while the switch runs or the session is read-only. Codex's permission chip SHALL work the same way with its two presets. Android keeps its picker. The session header's More button SHALL use the horizontal ellipsis on iOS and the vertical one on Android, and it opens the same session sheet as the title. The session title SHALL grow with the width of the session's bar, up to a readable maximum, and stop before the bar's actions. The long-press menu of a command (a shell code block or a Bash tool call) SHALL point at the pressed command on iPad.

#### Scenario: Pick a mode on iOS

- **WHEN** the user taps the mode pill of a controllable Claude Code session on an iPhone
- **THEN** the system menu lists Default, Accept edits, Plan and Auto with a checkmark on the current mode, and picking Plan switches the session

#### Scenario: Auto still asks

- **WHEN** the user picks Auto in the mode menu
- **THEN** the confirmation alert appears, and Cancel leaves the mode unchanged

#### Scenario: No vertical ellipsis on iOS

- **WHEN** a session is open on iOS
- **THEN** the header's More button shows a horizontal ellipsis

#### Scenario: Wider title on iPad

- **WHEN** a session with a long title is open on an iPad in landscape
- **THEN** the title uses the room the bar has instead of stopping at 200 pt

#### Scenario: Command menu on iPad

- **WHEN** the user long-presses a Bash tool call on an iPad
- **THEN** Copy / Run on the computer appear in a popover pointing at that tool call
