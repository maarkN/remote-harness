## ADDED Requirements

### Requirement: Bold Text

When the system's Bold Text setting is on, the app SHALL draw every text and text field one weight heavier than designed: regular as medium, medium as bold, bold as extra bold and italic as medium italic, including the conversation's markdown and the navigation bar titles. The app MUST follow the setting when it changes, also while the app is in the background, without a restart.

#### Scenario: Bold Text on
- **WHEN** the user turns on Bold Text and returns to the app
- **THEN** the session list's titles, the conversation and the prompt field are drawn one weight heavier

#### Scenario: Bold Text off
- **WHEN** Bold Text is off
- **THEN** text keeps its designed weights

### Requirement: Increase Contrast

When the system asks for more contrast (Increase Contrast on iOS, High contrast text on Android), each theme SHALL switch to its high-contrast variant: the same surfaces and accent fill, with `text`, `textMuted`, `accentText` and the status colors at 7:1 or more over the surfaces, the selected row and their soft fills, icons at 4.5:1, `border` at 3:1 and `borderStrong` at 4.5:1, each color keeping its hue. A test MUST check these ratios for the five themes.

#### Scenario: Increase Contrast in a light theme
- **WHEN** the theme is Light and the user turns on Increase Contrast
- **THEN** muted text, status colors and borders are drawn darker in the same hues, and the background does not change

#### Scenario: Every theme has a variant
- **WHEN** the palette test runs
- **THEN** the high-contrast variant of each of the five themes meets the 7:1, 4.5:1 and 3:1 minimums

#### Scenario: Setting changed while away
- **WHEN** the user changes Increase Contrast in Settings and comes back to the app
- **THEN** the app redraws in the matching variant
