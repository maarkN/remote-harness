## ADDED Requirements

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
