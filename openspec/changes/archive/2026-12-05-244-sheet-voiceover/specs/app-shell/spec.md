## ADDED Requirements

### Requirement: Sheets reachable with a screen reader

Every sheet the app draws over a screen (bottom sheets and centered pickers) SHALL expose its content to VoiceOver and TalkBack element by element: each row, switch, text field and button inside it MUST be reachable and activatable on its own, and the sheet MUST NOT be announced or activated as one element. The area outside the sheet that closes it on tap MUST NOT be a screen reader element, and it MUST NOT contain the sheet. While a sheet is open, VoiceOver MUST stay inside it (the screen behind is not reachable). With a screen reader, a sheet SHALL close only from its own controls (close, cancel, done or an action) or the VoiceOver escape gesture; the escape gesture MUST NOT close a sheet that does not close on a tap outside at that moment. Each sheet MUST keep a visible control that closes it. A source check MUST fail when a pressable with content is used as a sheet's backdrop.

#### Scenario: Rows of a sheet are separate elements

- **WHEN** VoiceOver is on and the user opens the theme, permission mode or session actions sheet
- **THEN** swiping moves through the sheet's title, each option and its close button one at a time, and a double tap on an option chooses it without closing the sheet unless that option closes it

#### Scenario: The backdrop is not reachable

- **WHEN** VoiceOver is on and a sheet is open
- **THEN** swiping never lands on the dimmed area outside the sheet nor on the screen behind it

#### Scenario: Escape gesture closes the sheet

- **WHEN** VoiceOver is on, a sheet is open and the user performs the escape gesture
- **THEN** the sheet closes as with a tap outside it

#### Scenario: A busy sheet stays open

- **WHEN** the close session sheet is closing the session and the user taps outside it or performs the escape gesture
- **THEN** the sheet stays open until the work ends

#### Scenario: Touch users keep tap outside

- **WHEN** VoiceOver is off and the user taps the dimmed area outside a sheet
- **THEN** the sheet closes, and a tap inside the sheet does not close it

#### Scenario: The pattern cannot come back

- **WHEN** a source file wraps a sheet's content in a pressable backdrop
- **THEN** the app's unit tests fail and name the file and line
