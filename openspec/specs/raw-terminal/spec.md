# raw-terminal Specification

## Purpose
Mirrors the raw content of the session's tmux pane in the app, as a fallback for TUI menus and dialogs.

## Requirements

### Requirement: Pane stream
After `pane.subscribe`, the daemon SHALL send the visible pane content including color sequences only when it changes, at most 4 times per second: a full `pane.frame { sessionId, text, cols, rows }` to a new viewer and whenever the size changes or most lines changed, and otherwise `pane.diff { sessionId, cols, rows, lineCount, scroll?, lines }` with how many lines the screen scrolled up (a growing log) and only the lines that still differ (`[index, text]`), which the app applies to its last frame. `pane.unsubscribe` or disconnection MUST stop the capture.

#### Scenario: Menu open
- **WHEN** the TUI opens the `/model` menu
- **THEN** the app receives a frame or diff with the menu

#### Scenario: Idle pane
- **WHEN** the content does not change
- **THEN** no new frame is sent

#### Scenario: One line of output
- **WHEN** a running command prints one new line in a 40-line pane
- **THEN** the viewers receive a `pane.diff` with the changed lines instead of the whole screen

#### Scenario: Second viewer
- **WHEN** another device subscribes to a pane that is already streaming
- **THEN** that device first receives a full `pane.frame`

### Requirement: Terminal in the app
The Terminal tab SHALL render the frames in a terminal emulator using the app theme, with a key bar (arrows, Enter, Esc, Tab, Shift+Tab, Ctrl+C, 1-9). The app SHALL be subscribed to the pane only while the terminal can be seen: its screen, or the session screen that holds the tablet inspector showing it, is focused and the app is in the foreground. It SHALL draw at most one frame per display frame, the latest, and redraw only the rows that changed unless the pane size changed. Characters a platform cannot draw as a one-column text glyph SHALL be drawn as a same-width substitute from one table (`⏺` as `●`, `⏵` as `►`, `⎿` as `└`). In the tablet inspector the key bar SHALL show every key at once, wrapping into as many rows as its width needs; the full-screen terminal keeps one scrolling row. A session that is not controllable (it has no tmux pane, such as an ended session) SHALL NOT be subscribed to: its terminal, on the full screen and in the tablet inspector, SHALL show a translated read-only state saying it has no terminal on the computer and that its conversation is kept, with the Resume action the conversation offers, and no key bar; once the session is resumed and controllable again, the terminal SHALL subscribe and show the pane.

#### Scenario: Navigate a menu
- **WHEN** the user taps the down arrow and Enter
- **THEN** the app sends `session.key` `Down` and `Enter` and the next frame shows the selection

#### Scenario: Hidden terminal
- **WHEN** the terminal screen is covered by another screen, or the app goes to the background
- **THEN** the app sends `pane.unsubscribe`, and subscribes again when the terminal is visible

#### Scenario: Busy pane
- **WHEN** one line of a busy pane changes in a frame
- **THEN** only that row is redrawn in the terminal

#### Scenario: Mode line on Android
- **WHEN** Claude Code's mode line reads `⏵⏵ accept edits on` on an Android device
- **THEN** the terminal shows `►► accept edits on`, with no boxes

#### Scenario: Ended session
- **WHEN** the user opens the Terminal of an ended session (on the iPhone's Terminal screen or the iPad inspector), with the app in pt-BR
- **THEN** no `pane.subscribe` is sent, the terminal shows the read-only state in Portuguese with **Retomar**, no error from the daemon is shown and no key bar is drawn

#### Scenario: Key bar in the tablet inspector
- **WHEN** the inspector shows the Terminal tab on a tablet
- **THEN** every key of the key bar is visible, in several rows, and none is cut at the screen edge

### Requirement: Focus the pane
`pane.focus { sessionId }` SHALL select the session's tmux window and pane on the computer (`select-window` then `select-pane`) and reply `ack`; a session without a live pane MUST be rejected with `not_controllable`. The daemon does not raise the terminal application.

#### Scenario: Focus from the tray
- **WHEN** the tray asks to focus a controllable session
- **THEN** tmux switches to that session's window and pane

#### Scenario: Read-only session
- **WHEN** `pane.focus` names a session without a pane
- **THEN** the reply is `error` `not_controllable`

### Requirement: Readable terminal text
The terminal mirror SHALL size its font to fit the pane's columns in its width, between 10 and 14 px and never under 10: a pane too wide for 10 px SHALL scroll sideways (and down, when its rows do not fit). Pinching SHALL zoom the mirror in up to four times its size and out until the whole pane fits the width. The font SHALL be fitted again whenever the mirror's width changes (rotation, Split View, resizing the tablet inspector), not only when the pane is resized. While a screen reader runs, the mirror SHALL expose the pane's rows as text the screen reader reads row by row, and MUST NOT announce each redraw of the pane.

#### Scenario: Wide pane on a phone
- **WHEN** a 200-column pane is mirrored on a phone in portrait
- **THEN** the text is drawn at 10 px and the mirror scrolls sideways to its last column

#### Scenario: Narrow pane
- **WHEN** a 40-column pane is mirrored on a phone in portrait
- **THEN** the text is drawn at 14 px and nothing scrolls sideways

#### Scenario: Pinch to enlarge
- **WHEN** the user pinches out on the mirror
- **THEN** the text grows up to four times its size and the user can pan across the pane

#### Scenario: Rotation
- **WHEN** the phone turns to landscape with the terminal on screen
- **THEN** the font is fitted to the new width without waiting for a change in the pane

#### Scenario: VoiceOver
- **WHEN** VoiceOver is on and the terminal is open
- **THEN** swiping through the mirror reads the pane's rows as text, and the pane's updates are not read aloud as they arrive
