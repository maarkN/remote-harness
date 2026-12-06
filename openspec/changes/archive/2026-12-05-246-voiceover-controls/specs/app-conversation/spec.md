## ADDED Requirements

### Requirement: Conversation with a screen reader

A tool call SHALL show its state with a distinct icon per state (running, done, failed) in the state's color, and its header SHALL be a button whose label says the tool's summary and its state, with an expanded state. The Thinking block, the compaction summary, tagged entries and unknown entries SHALL be buttons with an expanded state. Each key of the key bar SHALL have a translated name read instead of its glyph (for example "Control-C", "Return", "Up arrow", "Shift-Tab", "Delete"). When Send also offers "Send now" on a long press, "Send now" SHALL be a VoiceOver/TalkBack action of Send. The More options button SHALL say how many subagents are running when its dot shows. The permission mode button SHALL say the current mode. The assistant's bullet, the tool output's "⎿" and the composer's ">" MUST NOT be read aloud. All texts MUST be translated.

#### Scenario: Tool call state
- **WHEN** VoiceOver focuses a Bash call that failed
- **THEN** it reads the command's summary and "failed", and the icon is the failed one, not only a red dot

#### Scenario: Control-C
- **WHEN** VoiceOver focuses the "^C" key
- **THEN** it reads "Control-C, button"

#### Scenario: Send now
- **WHEN** a turn is running, the composer has text and the user picks "Send now" in the Send button's actions rotor
- **THEN** the message is sent at once, as with the long press

#### Scenario: Current mode
- **WHEN** the session is in plan mode and VoiceOver focuses the mode button
- **THEN** it reads "Permission mode: plan"

#### Scenario: Thinking block
- **WHEN** VoiceOver focuses a collapsed Thinking block and double-taps
- **THEN** it reads "collapsed" before and "expanded" after, and the reasoning is shown
