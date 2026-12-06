# push-notifications Specification

## Purpose
Alerts the paired device when a session needs attention, without exposing session content to external services.

## Requirements

### Requirement: Device registration
The app SHALL obtain the FCM token and send `device.register` once notification permission is granted; the daemon MUST store only tokens received over authenticated connections, keep at most one registration per paired device (the latest), and drop the registrations of devices that are revoked or no longer paired. A registration MAY say `turnActions: true`: that app build draws turn pushes itself on Android (see Turn notification actions); the daemon stores the flag with the token. A registration MAY say `widgets: true`: that app build has widgets fed by the widget refresh push; the daemon stores the flag with the token.

The app MUST NOT show the system notification prompt when it connects or reconnects: a permission already granted SHALL be registered on each connection without asking, and one never asked SHALL wait for the user. It SHALL ask only from: the **Notifications** step, shown right after the device name step of pairing when this phone has never been asked, push is on for this phone and the build has push (a screen saying notifications arrive when a session finishes a turn or needs the user, never with the conversation, with **Continue**, which shows the system prompt and then opens the session list, and **Not Now** at the leading edge of its bar, which opens the session list without asking); **Request Access…** in Settings → Notifications or Settings → Permissions; and turning the `Push notifications` toggle on. A permission granted from any of them SHALL register at once, without reconnecting. The offline demo MUST NOT ask.

#### Scenario: Token refreshed
- **WHEN** FCM refreshes the token
- **THEN** the app sends the new token and the daemon replaces that device's old one

#### Scenario: Ten devices
- **WHEN** ten paired devices each register their token
- **THEN** all ten receive pushes

#### Scenario: Revoked device
- **WHEN** a device is revoked
- **THEN** its push registration is removed and it receives no further pushes

#### Scenario: Build with widgets
- **WHEN** an app build with widgets registers with `widgets: true`
- **THEN** the daemon keeps the flag and sends that phone widget refresh pushes

#### Scenario: Connecting never asks
- **WHEN** a phone that was never asked for notifications connects to its computer
- **THEN** no system prompt appears and the phone does not register until the user asks for notifications

#### Scenario: Notifications step after pairing
- **WHEN** the user saves or skips the device name on a phone never asked for notifications, with push on for this phone
- **THEN** the Notifications step explains what arrives, and Continue shows the system prompt and then opens the session list

#### Scenario: Not now
- **WHEN** the user taps Not Now on the Notifications step
- **THEN** the session list opens with no system prompt, and Settings → Notifications says notifications were not asked yet with Request Access…

#### Scenario: Already allowed
- **WHEN** a phone whose notifications are already allowed pairs or connects
- **THEN** no Notifications step is shown and the phone registers its token

### Requirement: Push delivery
The daemon SHALL send a push to the registered tokens when a session finishes a turn (`Stop`, except one that keeps the session `running` because agent work is still in flight: the push follows the `Stop` that ends it), receives `Notification` or produces a permission request, unless a connected client has the app in the foreground. A client with hands-free on SHALL report itself as in the foreground while the mode is on, even with the screen locked or the app in the background, since it reads those events aloud; when it turns hands-free off it SHALL report its real visibility again. With a Firebase service account file the daemon SHALL send directly to FCM; without one it SHALL send through the push relay with each phone's grant. The config `push: "off"` (also set by `remote-harness push off`) MUST stop every push, live status updates included, and MUST apply to a running daemon without a restart.

An iPhone whose session has a registered Live Activity (one the daemon updates with the activity's own token) MUST NOT get the plain push for that session's finished turn, waiting `Notification` or permission request: the activity's update for the same change alerts instead (see Live status updates). Other phones, Android phones and the other pushes (reminders, schedules, tests) are unchanged.

On iOS, every push about a session SHALL carry the session id as its thread (`thread-id`), so the system groups a session's notifications. A permission request (tool, question or plan) SHALL be sent with the Time Sensitive interruption level, which the app is entitled to, and a scheduled prompt that ran (`scheduleRan`) with the Passive level; every other push keeps the default (Active) level.

#### Scenario: Session finishes
- **WHEN** `Stop` arrives and the app is in the background
- **THEN** the device receives "Session finished" with the profile

#### Scenario: Hands-free on in the background
- **WHEN** `Stop` arrives, the only connected app is in the background with hands-free on for that session
- **THEN** no push is sent, because that app reads the turn aloud

#### Scenario: Firebase not configured
- **WHEN** there is no service account and the phone registered with a relay grant
- **THEN** the daemon sends the push through the relay

#### Scenario: Turned off
- **WHEN** the user runs `remote-harness push off`
- **THEN** the running daemon sends no more pushes or live status updates until `remote-harness push on`

#### Scenario: Turn ends while a workflow runs
- **WHEN** `Stop` arrives with a `workflow` still running in `background_tasks` and the app is in the background
- **THEN** no "Session finished" push is sent; it is sent on the later `Stop` with no agent work in flight

#### Scenario: Session with a Live Activity
- **WHEN** a session with a Live Activity on the iPhone asks for a tool permission while an Android phone is also paired
- **THEN** the iPhone gets no plain push, its activity turns to waiting with an alert and a sound, and the Android phone gets the usual push

#### Scenario: Permission during a Focus
- **WHEN** a permission request is pushed to an iPhone in a Focus that allows Time Sensitive notifications
- **THEN** the notification is delivered at once instead of waiting for the Focus to end or the scheduled summary

#### Scenario: Schedule ran
- **WHEN** a scheduled prompt runs
- **THEN** its push is Passive: it goes to the notification list without lighting the screen or playing a sound

### Requirement: Content-free payload
The payload MUST contain only a generic title, the profile name, `sessionId`, the event type and `requestId` when present; never prompts, commands or paths. Schedule pushes (`scheduleRan`, `scheduleFailed`, `scheduleMissed`) carry the schedule's title (a label the user wrote, at most 60 characters) as the body instead of the profile name, and never the schedule's prompt.

On iOS, a push about a session SHALL be mutable, and the app's Notification Service Extension SHALL rewrite it from data the phone already has, never from anything added to the payload: the session's title as the title and the push's own title as the subtitle and, for a tool permission whose request the phone knows, the tool with its short target as the body ("Bash · pnpm test"). The short target MUST come from the same fixed table the live status uses (a file's base name, a command's program, a URL's host name, a subagent type). Without the session's title the push MUST stay as it was sent; without the request it keeps the profile name as the body.

The phone SHALL keep that data, the notification context, in the App Group shared with the extension: for each paired computer the titles of its most recent sessions and the short targets of its pending tool permissions, never prompts, commands, inputs or paths. It SHALL rewrite a computer's part whenever the app gets that computer's session list (in the foreground or in a widget refresh in the background) and drop the parts of computers no longer paired. Builds without the extension keep the plain text.

#### Scenario: Permission request
- **WHEN** a `Bash` call asks for permission
- **THEN** the push says "Permission pending" and the profile, without the command

#### Scenario: Schedule missed
- **WHEN** the schedule "Daily summary" is missed
- **THEN** the push says "Scheduled prompt missed" and "Daily summary", without the prompt

#### Scenario: Permission named on the phone
- **WHEN** session "api-refactor" asks to run `pnpm test --filter x` and the phone already knows the request from a widget refresh
- **THEN** the notification shows "api-refactor", "Permission pending" and "Bash · pnpm test", while the payload still holds only "Permission pending", the profile name and identifiers

#### Scenario: Request not known yet
- **WHEN** the phone knows the session but not the request
- **THEN** the notification shows the session title, "Permission pending" and the profile name

#### Scenario: Nothing known
- **WHEN** the phone has no title for the session
- **THEN** the notification shows "Permission pending" and the profile name, as sent

### Requirement: Deep link and actions
Every push and the live status link SHALL carry the sending daemon's ID. Tapping the notification SHALL open the session on that computer, switching the active computer first when it is another one; the "Allow"/"Deny" actions MUST answer the request by connecting in the background to that notification's computer. Requests with an `interaction` (question or plan) MUST NOT offer these actions. Permission pushes offer only Allow and Deny; the turn actions are only on turn pushes. On iOS, Allow SHALL show the `checkmark` symbol and Deny the `xmark` symbol. A push about a session that has no other category SHALL carry the generic `SESSION` category (no actions), and every category the app registers SHALL have a translated preview placeholder that iOS shows instead of "Notification" when previews are hidden: "Permission request" for `PERMISSION`, "Session update" for the others.

#### Scenario: Deny from the notification
- **WHEN** the user taps "Deny" on the notification
- **THEN** the app sends `permission.respond` with `deny` to the computer that sent it

#### Scenario: Question without actions
- **WHEN** Claude asks a question and the app is in the background
- **THEN** the push has no Allow/Deny actions and tapping it opens the session

#### Scenario: Notification from the other computer
- **WHEN** the desktop is active and the user taps a notification from the laptop
- **THEN** the app switches to the laptop and opens that session

#### Scenario: Previews hidden
- **WHEN** previews are set to "Never" and a permission push arrives
- **THEN** the lock screen shows "Permission request" (translated) instead of "Notification"

### Requirement: Interactive request title
The push for a request with an `interaction` SHALL use a generic title saying Claude is waiting for an answer (question) or for a plan review (plan), never the question or plan content.

#### Scenario: Plan ready
- **WHEN** `ExitPlanMode` reaches the daemon with the app in the background
- **THEN** the device receives "Plan ready for review" with the profile name

### Requirement: Push visibility and test
The daemon SHALL report its push mode (`firebase`, `relay` or `off`) in `auth.ok`, and `remote-harness doctor` and `remote-harness push status` SHALL print it with the number of registered phones. The app SHALL show, in the Notifications card of Settings, a `Push notifications` toggle for this phone (on by default, kept on the device, with the hint that only this phone is notified and never with the conversation). While it is on, the card SHALL show the daemon's mode, this phone's state (permission — allowed, not allowed or not asked yet —, registration, relay grant), what is missing when push cannot work (with **Request Access…**, which shows the system prompt, when notifications were never asked, and **Open Settings** when they are not allowed), and a "Send test notification" button. Turning it off SHALL send `device.unregister` with the phone's token, after which the daemon MUST drop that token from its registry, and the app MUST NOT register again (nor on token refresh) until the toggle is on. A test (`push.test`) MUST go only to the requesting phone, even with the app in the foreground, carry no session content, and answer `sent`, `off`, `unregistered` or `failed`. `remote-harness push test` SHALL send a test to every registered phone. All texts MUST be translated.

#### Scenario: Test from the app
- **WHEN** the user taps "Send test notification" with push working
- **THEN** a test notification appears on that phone and the card says it was sent

#### Scenario: Permission denied
- **WHEN** notifications are denied for the app
- **THEN** the card says so and offers to open the system settings

#### Scenario: Build without relay
- **WHEN** the daemon is in relay mode and the app build has no relay
- **THEN** the card says the computer needs a Firebase service account

#### Scenario: Older daemon
- **WHEN** the daemon does not report a push mode
- **THEN** the mode is shown as unknown and the test button is hidden

#### Scenario: Push off on this phone
- **WHEN** the user turns `Push notifications` off
- **THEN** the app sends `device.unregister`, the daemon no longer counts or targets that phone, and the status and test controls are hidden until the toggle is on again

#### Scenario: Never asked
- **WHEN** the card is shown on a phone never asked for notifications
- **THEN** it says notifications were not asked yet and Request Access… shows the system prompt, after which the phone registers

### Requirement: Question reminder push
The reminder for an interactive request SHALL be a push titled "Still waiting for your answer" (question) or "Plan still waiting for review" (plan), with the profile name as the body and the session deep link. It has no content from the session and no Allow/Deny actions, and it follows the same mute and foreground rules as other pushes.

#### Scenario: Reminder on the lock screen
- **WHEN** a question reminder is sent with the app in the background
- **THEN** the phone shows "Still waiting for your answer" with the profile name, and tapping it opens the session

### Requirement: Turn notification actions
The pushes for a finished turn (`Stop`) and for a session waiting for the user (`Notification`) of a controllable session SHALL carry the category `TURN`, or `TURN_QUEUE` when the session has queued prompts; a read-only session's pushes carry no turn category (only the generic `SESSION` one). `TURN` offers **Reply** (a text input action), **Reply by voice** and **Interrupt**; `TURN_QUEUE` adds **Send next queued**. The category is a fixed name: the payload still carries only the generic title, the profile name and identifiers. Every action MUST require the device to be unlocked (iOS `isAuthenticationRequired`; Android: a turn channel with private lock-screen visibility, so the actions only appear unlocked). The answers MUST go from the device to the notification's computer through the background responder (the Noise channel), never through the push relay:

- Reply sends `session.input` with the typed text and `mode: auto`;
- Interrupt sends `session.key` `Escape`;
- Send next queued sends `queue.sendNext`;
- Reply by voice opens the app on that session, starts the recording right away (continuous recording and voice polish as in the composer) and sends the prompt when the recording ends.

An action whose answer fails opens the session instead.

#### Scenario: Reply from the lock screen
- **WHEN** the iPhone is locked and the user picks Reply on "Session finished"
- **THEN** iOS asks to unlock, then the typed text reaches the session as a prompt, and the push relay never sees it

#### Scenario: Queue offered only with queued prompts
- **WHEN** a session finishes with two prompts queued
- **THEN** its push has the `TURN_QUEUE` category with Send next queued, and a session with an empty queue gets `TURN`

#### Scenario: Reply by voice
- **WHEN** the user picks Reply by voice
- **THEN** the app opens that session already recording and sends the prompt when the user finishes

#### Scenario: Permission push unchanged
- **WHEN** a permission request is pushed
- **THEN** it offers only Allow and Deny

### Requirement: Android turn pushes as data messages
For Android devices registered with `turnActions: true`, the daemon SHALL send turn pushes as high-priority data messages (title, body, category and identifiers in `data`, no `notification` block), which the app draws on the turn channel with the category's actions, also when it was in the background or closed. Every other device keeps the notification message (Android without buttons, iOS with the category).

#### Scenario: Old Android build
- **WHEN** an Android device registered without `turnActions` gets a turn push
- **THEN** it receives the usual notification message, drawn by the system without actions

### Requirement: Widget refresh push
The daemon SHALL send a widget refresh push to the devices registered with `widgets: true` when what widgets show changes: the number of waiting sessions (state `waiting` or with a pending request), the number of running sessions or the set of pending permission requests. The push MUST be data only, holding just `event: "widgets"` and the daemon ID (no title, body, session ID or other content); on iOS a background push (`content-available`, push type `background`, priority 5), on Android a data message collapsed under `widgets`. The daemon SHALL send at most one every 30 s, with a trailing push carrying the latest change, and MUST NOT send it while a connected app is in the foreground or with push off. It SHALL go through the push relay like any other push when the daemon has no Firebase service account.

#### Scenario: Request while the phone is locked
- **WHEN** a permission request arrives and no app is in the foreground
- **THEN** devices with widgets receive a data-only push with `event: "widgets"` and the daemon ID, besides the permission push

#### Scenario: Bursty session
- **WHEN** sessions change state ten times within 30 s
- **THEN** at most two widget refresh pushes are sent, the last one after the latest change

#### Scenario: App in front
- **WHEN** an app is connected and in the foreground
- **THEN** no widget refresh push is sent
