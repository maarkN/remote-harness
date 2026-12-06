## ADDED Requirements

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
