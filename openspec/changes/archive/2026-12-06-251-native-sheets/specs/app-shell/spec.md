## ADDED Requirements

### Requirement: Native sheets

Every sheet the app shows over a screen SHALL be the shared sheet. On iOS it MUST be a system sheet: swiping it down dismisses it (unless it must stay open at that moment), on iPad it is centered at the system form or page sheet size, and it uses the system presentation animation. On Android it SHALL be a bottom sheet over a dimmed backdrop, at most 560 pt wide on tablets, that fades in instead of sliding when the system removes animations. The app MUST show at most one sheet at a time: a sheet asked for while another one is shown or still closing SHALL wait until that one is gone, and ⌘/ MUST NOT open the shortcuts sheet while another sheet is shown. A choice made inside a modal (New session's folder, template and model pickers) SHALL open as a screen pushed inside that modal, and a picker inside a sheet SHALL replace the sheet's content with a way back, never as a second sheet. A text field in a sheet MUST stay visible above the on-screen keyboard while it is focused, and the sheet's confirm buttons MUST stay reachable. A sheet with a single height MUST NOT show a grabber.

#### Scenario: Swipe to dismiss

- **WHEN** a sheet that can be closed is open on iOS and the user swipes it down
- **THEN** it closes as with its close button

#### Scenario: A sheet that must stay open

- **WHEN** the close session sheet is closing the session and the user swipes it down
- **THEN** the sheet stays open until the work ends

#### Scenario: Sheets on iPad

- **WHEN** a sheet opens on an iPad
- **THEN** it is centered at the system form or page sheet size instead of spanning the bottom of the window

#### Scenario: One sheet at a time

- **WHEN** the user picks Templates in the session sheet
- **THEN** the session sheet closes and the templates sheet opens once it is gone, never on top of it

#### Scenario: Shortcuts over a sheet

- **WHEN** a sheet is open and the user presses ⌘/
- **THEN** the shortcuts sheet does not open

#### Scenario: Pickers inside New session

- **WHEN** the user taps Browse, See all, Templates or the model row in New session
- **THEN** the picker is pushed inside the New session modal with a back button, and choosing fills the form, which keeps everything typed

#### Scenario: Templates inside the schedule editor

- **WHEN** the user opens templates from the schedule editor
- **THEN** the editor's sheet shows the templates with a way back, and picking one returns to the editor with the text added

#### Scenario: Field above the keyboard

- **WHEN** the user renames the computer, a device or edits a queued prompt in a sheet on an iPhone
- **THEN** the focused field and the sheet's buttons stay visible above the keyboard

#### Scenario: Reduce Motion on Android

- **WHEN** Remove animations is on in Android and a sheet opens
- **THEN** it fades in instead of sliding up
