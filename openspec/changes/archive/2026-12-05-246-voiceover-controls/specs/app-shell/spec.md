## ADDED Requirements

### Requirement: Custom controls with a screen reader

Custom controls SHALL announce a translated label, a role and their state to VoiceOver and TalkBack. The title of each card and sheet MUST be announced as a heading. Glyphs that only decorate (bullets, dots, chevrons and arrows drawn as text, warning signs next to a text that already says it) MUST NOT be read aloud, also when they sit inside a control whose label is built from its content. A choice among options (permission modes, always-allow scopes, the new session's profile) MUST be exposed as radio buttons with a checked state instead of "●/○" glyphs. Every switch MUST have a label that names what it toggles. A dimmed backdrop that closes a sidebar or panel MUST have a label that says what it closes. All these texts MUST be translated in every app language.

#### Scenario: Headings
- **WHEN** VoiceOver is on and the user moves by headings in Settings
- **THEN** each card's title (Appearance, Notifications, Computers…) is announced as a heading

#### Scenario: Mode options are radios
- **WHEN** VoiceOver focuses the "plan" option of the permission mode sheet while the session is in plan mode
- **THEN** it reads "plan", its hint, "radio button, checked", and never "black circle"

#### Scenario: Labeled switch
- **WHEN** VoiceOver focuses a profile's switch in the session's mute controls
- **THEN** it reads the profile's name and the switch's state

#### Scenario: Sidebar backdrop
- **WHEN** VoiceOver focuses the dimmed area next to the iPad's overlay sidebar
- **THEN** it reads a translated "Hide sessions" button
