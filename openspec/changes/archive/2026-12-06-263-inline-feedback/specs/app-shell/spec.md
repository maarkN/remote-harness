## ADDED Requirements

### Requirement: Transient status and inline errors
The app MUST NOT use an alert only to inform or only to report a failure; alerts SHALL remain for confirming a destructive or costly action and for a choice that needs an answer before going on. The failure of a form or panel (New session, Devices, the commit panel, the schedule editor) SHALL show inline in that form. The outcome of a quick action elsewhere (mode, mute, follow, model, queue, session actions, the schedules list, commit / push / pull request done, polishing unavailable) SHALL show in the transient status: one line at the bottom of the screen with a success, failure or neutral icon, an optional action (such as "Open" for a pushed branch or an opened pull request) and a success or error haptic, replaced by a newer one and gone after a few seconds. The transient status, the undo bar and the in-app notice MUST NOT go away on a timer while a screen reader runs (they show a Dismiss button instead) and SHALL be announced to the screen reader on iOS when they appear. The connection banner SHALL be announced when it appears or its text changes. A choice tied to the action the user just took (attach from the camera or the library; how to start in a checkout another session uses) SHALL open the native action sheet on iOS, anchored to its button on iPad; Android keeps its dialog. Loading SHALL show an activity indicator with text that names what loads ("Loading changes…"), never a bare "loading…". A copy action SHALL confirm with a haptic and, on a button, a check icon and "Copied" for a moment; a copy without a button to change (a menu item) SHALL show the transient status. Texts MUST be translated (pt-BR, en-US, es-ES).

#### Scenario: Mute fails
- **WHEN** muting a session from the list fails because the computer is offline
- **THEN** the transient status shows the failure with an error haptic and no alert appears

#### Scenario: Branch pushed
- **WHEN** the push from the changes screen succeeds on a repository without `gh`
- **THEN** the transient status says the branch was pushed, with "Open" for the compare page, and goes away by itself

#### Scenario: Commit fails
- **WHEN** the commit fails because the agent is working
- **THEN** the commit panel shows the reason inline and keeps the message

#### Scenario: Screen reader running
- **WHEN** VoiceOver is on and a session is hidden
- **THEN** "Session hidden · Undo" is announced and stays until the user taps Undo or Dismiss

#### Scenario: Attach on iPad
- **WHEN** the user taps attach in the composer on an iPad
- **THEN** a native action sheet with Take Photo and Choose from Library points at the attach button

#### Scenario: Copy the command
- **WHEN** the user taps "Copy the command" in the setup guide
- **THEN** the button shows a check and "Copied" for a moment, with a haptic, and the command is on the clipboard

#### Scenario: Destructive confirmation
- **WHEN** the user taps Revoke on a device
- **THEN** a confirmation alert still asks before revoking it

## MODIFIED Requirements

### Requirement: In-app notices
While the app is in the foreground, when a session other than the one on screen finishes a turn, asks a tool permission, asks a question or has a plan ready for review, the app SHALL show a notice: a banner at the top of the screen with what happened ("Session finished", "Permission requested", "Has a question", "Plan ready for review") and the session's title. Tapping it SHALL open that session; it SHALL go away on its own after a few seconds or when dismissed, and a newer notice replaces the one shown. While a screen reader runs the notice MUST NOT go away on its own (Dismiss closes it), and on iOS it SHALL be announced when it appears. No notice SHALL appear for the session on screen (its screen shows the event), for a muted session or profile, for a request created more than a minute ago (replayed on reconnect or after switching computers) or in the offline demo. A finished turn SHALL give a haptic only while push notifications are on for this phone. The notice needs no daemon change: it is derived from the session and permission updates the app already receives. Texts MUST be translated (pt-BR, en-US, es-ES).

#### Scenario: Finished elsewhere
- **WHEN** the user is reading session A and session B's turn ends
- **THEN** a banner reads "Session finished" with B's title, and tapping it opens B

#### Scenario: Question in the open session
- **WHEN** the session on screen asks a question
- **THEN** no banner appears (the question card is already on screen)

#### Scenario: Muted profile
- **WHEN** a session of a muted profile asks a permission while another session is on screen
- **THEN** no banner appears

#### Scenario: Replayed request
- **WHEN** the app reconnects and the daemon lists a permission created ten minutes ago
- **THEN** no banner appears for it; the Waiting for you strip still lists it

#### Scenario: Notice with VoiceOver
- **WHEN** VoiceOver is on and session B asks a permission while session A is on screen
- **THEN** VoiceOver reads "Permission requested" with B's title, and the banner stays until it is opened or dismissed
