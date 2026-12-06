## MODIFIED Requirements

### Requirement: iOS widgets
The app SHALL offer one widget in the iOS widget gallery with these families: small (waiting and running counts, the time of the snapshot; a tap opens the session list), medium (up to three sessions with state, title and time, the pending permission highlighted, Deny and Allow for the oldest pending request, each session opening by deep link on its computer), Lock Screen circular (waiting count), rectangular (waiting and running counts and the 5-hour and weekly limits) and inline (counts). Home Screen families SHALL use the theme colors and Lock Screen families the system's vibrant rendering. The gallery name and description SHALL be localized in the three languages. Deny and Allow MUST be performed in the app's process and answered over a short-lived connection to the snapshot's computer, also when the app is not running. Allow MUST only run on an unlocked device, as on the Live Activity: wherever iOS shows the widget on a locked device, it asks for Face ID, Touch ID or the passcode first; Deny MUST NOT.

#### Scenario: Allow from the Home Screen
- **WHEN** the app is closed and the user taps Allow on the medium widget
- **THEN** the request is answered on its computer, the buttons disappear at once and the widget then shows the fresh state

#### Scenario: Lock Screen limits
- **WHEN** the 5-hour window is at 72 % and the weekly one at 40 %
- **THEN** the rectangular Lock Screen widget shows both percentages

#### Scenario: No extra prompt on the Home Screen
- **WHEN** the user taps Allow on the medium widget on the Home Screen (the iPhone is unlocked)
- **THEN** the request is answered without any Face ID or passcode prompt
