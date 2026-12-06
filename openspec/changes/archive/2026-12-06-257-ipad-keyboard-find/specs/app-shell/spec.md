## MODIFIED Requirements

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
