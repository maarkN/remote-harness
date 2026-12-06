## ADDED Requirements

### Requirement: Cancel and confirm in modals and editors

Every modal screen and editor sheet SHALL give an obvious way to leave it in its top bar. New session SHALL show Cancel at the leading edge and Start at the trailing edge (Start stays disabled until a folder and a profile are set and shows progress while the session starts). Name this device SHALL show Skip at the leading edge and Save at the trailing edge. The pairing screen SHALL show Cancel at the leading edge once a computer is paired, and none on the first launch, which has nowhere to go back to; scanning pairs by itself, so it has no confirm button. The setup guide SHALL show Done at the trailing edge. The schedule, template and queued-prompt editors SHALL show Cancel at the leading edge and Save at the trailing edge of their sheet's top bar, with the title between them, and keep Delete (existing items) in the form. When a modal or an editor has unsaved text (anything typed in New session, a changed device name, an edited schedule, template or queued prompt), leaving it by Cancel, Skip, a swipe, Esc, the Android back button or a tap outside SHALL first ask with Discard Changes (destructive) and Keep Editing; leaving a form with nothing changed, or after Start or Save, MUST NOT ask.

#### Scenario: Cancel a clean New session

- **WHEN** the user opens New session and taps Cancel without typing anything
- **THEN** the modal closes without asking

#### Scenario: Swipe away a New session with text

- **WHEN** the user types a name and a first prompt in New session and swipes the modal down
- **THEN** the system asks to Discard Changes or Keep Editing; Keep Editing leaves the modal open with the text

#### Scenario: Edit a schedule

- **WHEN** the user opens a schedule, changes its prompt and taps outside the sheet or presses Esc
- **THEN** the app asks before discarding; Save in the top bar saves it and closes the sheet without asking

#### Scenario: First pairing

- **WHEN** the app has no paired computer and shows the pairing screen
- **THEN** there is no Cancel in its bar; after a computer is paired, opening pairing again shows Cancel at the leading edge
