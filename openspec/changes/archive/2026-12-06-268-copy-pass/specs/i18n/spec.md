## ADDED Requirements

### Requirement: Copy style
The app's en-US texts SHALL use title-style capitalization for buttons, menu items, navigation, sheet and card titles, in-app notice titles and keyboard shortcut titles ("Close Session", "Run Command…", "New Session", "Check for Updates"), and sentence case for labels, switch titles, hints and body text; alert titles that are full questions stay in sentence case. The daemon's notification titles SHALL use title-style capitalization without ending punctuation ("Permission Pending", "Session Finished"). pt-BR and es-ES follow their own capitalization rules. A failure SHALL be titled by what failed ("Couldn't Change Notifications", "Couldn't Resume the Session"), never a generic "That didn't work", and its message SHALL say why or how to fix it; an error that is not one of the protocol's codes SHALL read a translated "Something went wrong. Try again." instead of its raw English message. A screen that needs a newer computer SHALL say to update Remote Harness on it, with the command. Bodies SHALL describe the effect for the user, not the mechanism behind it.

#### Scenario: Menu item
- **WHEN** the session menu opens in English
- **THEN** it reads "Run Command…", "View Terminal" and "Close Session"

#### Scenario: Notification title
- **WHEN** a permission push arrives on a phone set to English
- **THEN** its title reads "Permission Pending"

#### Scenario: Library error
- **WHEN** an action fails with an error raised by a library rather than the computer
- **THEN** the app shows "Something went wrong. Try again." in the phone's language, not the library's message
