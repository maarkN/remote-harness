## MODIFIED Requirements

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
