# live-status Specification

## Purpose
Shows what a working session is doing on the phone outside the app (iOS Live Activity and Dynamic Island, Android ongoing notification), kept up to date by the daemon through push, including sessions followed from the computer while the app is closed.

## Requirements

### Requirement: Live status start
The app SHALL start a live status for a session when it sees the session change to `running` while the app is in the foreground, unless "Live status" is turned off in Settings (on by default) or the session or its profile is muted. With a daemon that announces follows (`live.follow`), it SHALL do so only for a session this phone follows (directly or through its profile's **Follow new sessions**); with an older daemon, for any session. On iOS it SHALL reuse the session's existing Live Activity when there is one (updating it back to working with a new start time); otherwise, when the daemon shares activities (`live.shared`) and the computer already has an activity on this phone, the session SHALL join it (registered with that activity's push token, see One live status per computer); otherwise it starts one; on both platforms it SHALL send `live.register` with the session id, platform, FCM token and, on iOS, the activity push token. A daemon that does not know `live.register` MUST NOT cause an error in the app.

#### Scenario: Prompt sent from the phone
- **WHEN** the user sends a prompt from the app to a followed session and the session becomes `running`
- **THEN** a live status for that session starts and is registered with the daemon

#### Scenario: Session not followed
- **WHEN** a session this phone does not follow becomes `running` with the app in front and a daemon that announces follows
- **THEN** no live status starts for it

#### Scenario: Second session on the same computer
- **WHEN** a followed session becomes `running` while another session of the same computer already has a Live Activity on the iPhone
- **THEN** no second activity appears: the session joins the existing one

#### Scenario: Muted session
- **WHEN** a muted session becomes `running`
- **THEN** no live status starts

#### Scenario: Setting off
- **WHEN** "Live status" is off in Settings
- **THEN** no live status starts and the existing ones end

#### Scenario: New turn while done
- **WHEN** a session whose live status shows "done" (within its 15 minutes) starts a new turn
- **THEN** the same activity turns back to working with a new timer and no second activity appears

### Requirement: Live status content
The live status SHALL show, on the iOS lock screen: the glyph of the session's agent in the agent's fixed color, without a container, as the only icon, or, when the daemon sends no agent, the app's transparent mark as a template image tinted with the accent color (never the whole app icon); `<profile> · <machine>` (the computer's host name, falling back to the profile name); a state pill with the state name in the state color; the session name; the session folder (home shortened to `~`); while working or waiting, a large tabular timer of the time in the current state in the state color (working: the turn; waiting: the wait), always in digits (`m:ss`, `h:mm:ss` past an hour) and never truncated, with a small label ("working", "waiting"); on the right, the summary of the other sessions the activity follows on that computer ("2 working · 1 waiting", see One live status per computer) or, without one and while waiting, the turn's working time; once done, "finished … ago"; a "what it's doing now" line with a translated phrase the daemon picks from a fixed table (see below), or the current task when the user opted in; a row with the glyphs of the last five step categories (`⌘` command, `✎` edit, `⌕` search, `⇄` web, `⌥` subagent, `?` permission, `·` other), the current one in the state color; a line with the current step (the tool and its short target, e.g. `Bash · pnpm test`, `Edit · app.ts`); and, only while working with a todo list, a determinate bar of that progress. The lock screen card MUST NOT show the time since the phone was notified nor a line of counters (todo progress, subagents, background tasks, tools); every text on it SHALL be at least 13 pt and of medium weight or heavier. The folder, the current step and the "what it's doing now" line (phrase or task) SHALL be marked privacy sensitive, so iOS redacts them when the Lock Screen hides sensitive content. The live status MUST NOT show an indeterminate progress indicator (widgets don't animate it). Color MUST encode only the state (working = the text color, waiting = the accent, done = success, closed = muted text: the accent marks only a session that waits for the user), on the border, the timer, the state line, the progress bar and the current glyph, with the colors chosen by the system appearance the activity is drawn in: `palette` in the props for dark, `paletteLight` for light, each falling back to the dark or light theme values; the agent glyph keeps the agent's fixed color. The Dynamic Island's keyline SHALL take the state color and the Lock Screen's system action (its dismiss control) the text color. While a tool permission waits, the banner SHALL show Deny and Allow buttons that answer it (see Live status updates), at the regular control size and at least 12 pt apart, and no other control: tapping the card opens the session. When the turn is done, the phrase line reads "Finished after X", X being the turn's duration in words (seconds under a minute, else minutes, with hours past an hour), and takes the place of the timer, with "finished … ago" beside it; when the session closed, the timer freezes at the turn's duration with the "total" label and the banner stays muted with the hint that the transcript is kept. The lock screen card and the expanded Dynamic Island MUST fit the height iOS gives a Live Activity in every state (working, waiting, done, closed), on the smallest supported iPhone and on iPad and in the three languages, with the header row and, while waiting, the Deny and Allow buttons fully visible and tappable. To fit, the lock screen card SHALL lay its content out as: the header row (agent glyph or mark, session name, state pill); one line with `<profile> · <machine>` and the folder; the times row; while working, the "what it's doing now" line with the glyph row beside it; the current step line; and last, while working with a todo list the progress bar, while waiting the buttons, once closed the hint. While waiting the card SHALL leave out the "what it's doing now" line and the glyph row (the state pill and the current step say what waits). Without a session name the header row SHALL show `<profile> · <machine>` in its place. In the Dynamic Island the compact view SHALL show on the leading side, while working, the app mark in the text color with its waves counting the turn's steps: one wave at the first step, two at the second, three at the third, one again at the fourth and so on (`steps` in the props; all three without it), so every update of the turn lights the next wave (iOS animates a Live Activity only when its content changes, never in a loop); otherwise the agent glyph (or the mark). On the trailing side it SHALL show the state as a symbol in the state color (an hourglass with a clock waiting, a double check done, a folder with a check closed) or, while working, a short timer (`m:ss`). The minimal view SHALL show the same waving mark while working and the same symbol otherwise, never only a colored dot. When the island is limited in width (iOS 27 and later), the compact trailing and minimal views SHALL use variants that fit a 28 pt circle. The expanded view shows the glyph or mark, `<profile> · <machine>` and the timer on top and, below, the session name, the state pill (with the glyph row beside it, or while waiting the current step), then while waiting the Deny and Allow buttons, otherwise the "what it's doing now" line and the current step line (once closed, the hint); the expanded view leaves out the folder and the progress bar. Every text of the expanded view MUST stay inside the island, clear of its rounded corners and its bottom edge. Tapping it MUST open the session. Push payloads for the live status MAY contain the session title, its working directory and the current step's tool with a target sanitized by the daemon from a fixed table (a file's base name, a command's program and, for a short list of programs, its subcommand, a URL's host name, a subagent type; nothing for any other tool), and MUST NOT contain any other session content, except the current task below: only the profile and host names, the agent id, the state, step categories from a fixed table derived from the tool name (with the tool name), glyphs, the tool and task counts, the todo progress counts, the pending request id and tool name with the button labels, timestamps, the session's deep link, the phrase and the translated labels, and the palette.

The phrase SHALL come from a fixed table the daemon applies to signals it already has (the tool name, a file's extension or a directory name, a command's program and subcommand, a URL's host), and only the phrase leaves the daemon: Reading docs… (Read of Markdown or text files or under `docs/`, WebFetch of a docs host), Exploring the code… (Read, Grep, Glob otherwise), Updating scripts… (Edit / Write of shell scripts, under `scripts/`, a Makefile), Editing code… (Edit / Write otherwise), Creating a PDF… (Write of a `.pdf`, a PDF tool in Bash), Committing and pushing… (`git commit`, `git push`, `gh pr`), Running tests…, Building…, Installing dependencies…, Running commands… (other commands), Researching on the web… (WebSearch, other WebFetch), Delegating to N agents… (Task / Agent, N the running subagents, at least 1), Planning… (todo list tools), Thinking…, Writing the answer…, Using tools… (any other tool); and, once the turn is done, Finished after X (the turn's duration). The app's own updates (without the daemon's steps) SHALL use the same done phrase from the app's catalog.

The setting **Show the current task on the lock screen** (Settings → Notifications, under Live status) SHALL be off by default and kept per phone. When on, and only while working or waiting, the payload SHALL also carry the in-progress todo item's present-tense form (from `TodoWrite`, or `TaskCreate` / `TaskUpdate`) on one line, clipped to 48 characters, and the card shows it instead of the phrase. Settings and the privacy policy SHALL explain that this sends text from the session through push.

Texts SHALL be translated (pt-BR, en-US, es-ES). On Android the notification title SHALL carry the agent's name (when the props have one), the session and the state, and the body the task or phrase, the current step (or the step category when there is none), the progress, the subagent and background task counts, the tool count and the glyph row; while a permission waits it SHALL have Allow, Deny and Open actions.

#### Scenario: Running a command
- **WHEN** Claude Code calls the Bash tool with `pnpm test --filter daemon`
- **THEN** the live status shows `Bash · pnpm test` as the current step, lists "Bash · running a command" among the latest steps and the glyph row gains `⌘`, and the rest of the command is never sent

#### Scenario: Editing a file
- **WHEN** Claude Code calls Edit on `/Users/me/project/src/app.ts`
- **THEN** the current step is `Edit · app.ts`, without the directories

#### Scenario: Searching
- **WHEN** Claude Code calls Grep with a pattern
- **THEN** the current step is `Grep`, and the pattern is never sent

#### Scenario: Todo progress
- **WHEN** the session's todo list has 7 items, 3 of them completed, while working
- **THEN** the live status shows a determinate bar at 3/7 and no indeterminate indicator

#### Scenario: Working without a todo list
- **WHEN** a working session has no todo list
- **THEN** the live status shows no progress bar or spinner; the ticking timer and the state line remain

#### Scenario: Waiting for a while
- **WHEN** a session has been waiting for permission for 10 minutes
- **THEN** the border, timer and state line have the waiting color, the state line shows the waiting state, and the Deny / Allow buttons are visible

#### Scenario: Turn finished
- **WHEN** a turn that started 4 minutes ago finishes
- **THEN** the card reads "Finished after 4 min" where the timer was, with "finished … ago" counting beside it, and the colors turn to the done color

#### Scenario: Short turn
- **WHEN** a turn that started 40 seconds ago finishes
- **THEN** the card reads "Finished after 40 s"

#### Scenario: Agent on the card
- **WHEN** a Codex session is working
- **THEN** the card and the compact Dynamic Island view show the Codex glyph in its color, without a square, instead of the app mark, and the Android notification title starts with "Codex"

#### Scenario: Older daemon without an agent
- **WHEN** the props carry no agent
- **THEN** the card shows the app mark and the Android title has no agent name

#### Scenario: Waiting card fits the lock screen
- **WHEN** a session with a long title, a todo list, a subagent and six tools waits for a Bash permission, on an iPhone SE and on an iPad, in pt-BR
- **THEN** the lock screen card shows the header row with the state pill, the profile, computer and folder line, the times, `Bash · pnpm` and the Deny and Allow buttons (regular size, at least 12 pt apart, no Open link), all inside the card and tappable, with no row clipped at the top or the bottom

#### Scenario: Working card fits the lock screen
- **WHEN** a working session has a todo list at 3/5 and the phrase "Running tests…"
- **THEN** the lock screen card shows the header row, the profile line, the times, the phrase with the glyph row beside it, the current step and the progress bar, with no row clipped

#### Scenario: Timer in digits
- **WHEN** a session has been working for 6 minutes 12 seconds, with the phone in pt-BR, en-US or es-ES
- **THEN** the lock screen card's timer reads `6:12`, with no words and no ellipsis, and a turn past an hour reads `1:02:07`

#### Scenario: Expanded Dynamic Island edges
- **WHEN** the user long-presses the Dynamic Island of a working, waiting or done session
- **THEN** every row of the expanded view, the last one included, is fully inside the island, none cut by the rounded corners or the bottom edge

#### Scenario: Expanded Dynamic Island while waiting
- **WHEN** the user long-presses the Dynamic Island of a session waiting for a permission
- **THEN** the expanded view shows the session name, the waiting pill with the current step and the Deny and Allow buttons, fully visible and tappable

#### Scenario: Waiting shows the wait and the work
- **WHEN** a session worked for 14 minutes and has been waiting for a permission for 2 minutes
- **THEN** the big timer shows about 2:00 labelled "waiting", the side shows "working 14:00", and Deny and Allow are visible

#### Scenario: Phrase from a fixed table
- **WHEN** Claude Code runs `pnpm vitest run src/login.test.ts` in Bash
- **THEN** the card shows "Running tests…", and neither the arguments nor the file name of the command are sent

#### Scenario: Current task off by default
- **WHEN** the session's todo list has "Implementing the login screen" in progress and the setting is off
- **THEN** the payload carries no task and the card shows the phrase

#### Scenario: Current task on
- **WHEN** the user turned on Show the current task on the lock screen and the in-progress todo reads "Implementing the login screen with the new rate limit rules"
- **THEN** the card shows the first 48 characters of it, ending with an ellipsis

#### Scenario: Older payload
- **WHEN** the widget receives props without the new fields (older daemon)
- **THEN** it renders with the profile name as header and no session, folder, steps, current step, progress, glyphs, labels, phrase or buttons, in the dark colors

#### Scenario: Theme palette
- **WHEN** the app starts a live status while rendering the dark theme
- **THEN** the banner background is `#0D0D0D`, the waiting color is the amber accent and the working color the text color

#### Scenario: Tasks in parallel
- **WHEN** a working session has one background task and two running subagents
- **THEN** its live status carries "2 subagents · 1 background task" (shown in the Android notification; the lock screen card has no counters line), and nothing else about those tasks

#### Scenario: Minimal view while waiting
- **WHEN** another app's activity shares the Dynamic Island and the session waits for a permission
- **THEN** the minimal view shows the hourglass with a clock in the accent, not the mark and a dot

#### Scenario: Island limited in width
- **WHEN** the Dynamic Island is limited in width on iOS 27 while the session works
- **THEN** the compact trailing view shows a short timer and the minimal view the waving mark, both fitting a 28 pt circle

#### Scenario: Light appearance
- **WHEN** the iPhone is in light mode and the app's theme is dark
- **THEN** the Lock Screen card is drawn with the light palette (`paletteLight`), and in dark mode with the dark one

#### Scenario: Locked phone hides details
- **WHEN** the Lock Screen hides sensitive content while the session works
- **THEN** the folder, the current step and the phrase are redacted and the rest of the card shows

#### Scenario: Waves follow the turn
- **WHEN** a working session reaches its first, second, third and fourth step
- **THEN** the compact Dynamic Island's mark shows one, two, three and again one wave, changing only when the live status updates

#### Scenario: Older daemon without steps
- **WHEN** the props carry no step count while the session works
- **THEN** the compact Dynamic Island shows the mark with its three waves

### Requirement: Live status updates
The daemon SHALL keep registered live statuses up to date through FCM while the session is registered: `UserPromptSubmit` → working (new start time; an unfinished todo progress carries over, a finished one is dropped), a permission request or a waiting notification → waiting for you (a tool permission also sets `pending` with its request id and tool), the permission resolution → working (pending cleared), transcript tool/thinking/text entries → step, current step, glyph and tool count, `TodoWrite` / `TaskCreate` / `TaskUpdate` entries → todo progress, changes of the session's background tasks or running subagents → their counts, `Stop` → done (a `Stop` that keeps the session `running` because agent work is still in flight leaves it working, with the same start time), `SessionEnd` → closed. State and pending changes MUST be sent immediately; step, current step, progress, tool and task count changes at most every 15 seconds. On `Stop` it MUST update the activity to done (Android: a notification that is not persistent), keep the registration and end the activity 15 minutes later unless a new `UserPromptSubmit` comes first, which MUST turn the same activity back to working. On `SessionEnd` it MUST end it right away. On iOS the update uses the activity push token (when several sessions share one activity, the update shows the one it focuses, see One live status per computer), and the update that turns the activity to waiting for you or to done MUST carry an alert (the session title, else the profile name, and the translated state) with the default sound, since the daemon sends that iPhone no plain push for the change; no other update alerts, and none does while a connected app is in the foreground; on Android a notification with a per-session tag on the low-importance "Live status" channel. The Deny / Allow buttons of the activity SHALL reach the app as interactions whose target names the decision and the request id; the app SHALL answer with `permission.respond` over a short-lived connection, as it does for notification actions. On a locked iPhone, Allow MUST ask for Face ID, Touch ID or the passcode before the app answers, like the notification's Allow; Deny MUST NOT. The app MUST NOT answer an Allow from a button that skipped that check.

#### Scenario: Waiting for permission
- **WHEN** a registered session asks for a tool permission
- **THEN** the live status immediately shows "waiting for you" with the Deny / Allow buttons for that request

#### Scenario: Allow from the lock screen
- **WHEN** the iPhone is locked and the user taps Allow on the activity
- **THEN** iOS asks for Face ID or the passcode first, and only once the phone is unlocked the app sends `permission.respond` `allow` for the pending request; the status returns to working once the daemon resolves it

#### Scenario: Unlock cancelled
- **WHEN** the iPhone is locked, the user taps Allow on the activity and cancels the Face ID or passcode prompt
- **THEN** no answer is sent and the activity keeps waiting

#### Scenario: Deny from the lock screen
- **WHEN** the iPhone is locked and the user taps Deny on the activity
- **THEN** the app sends `permission.respond` `deny` without asking to unlock

#### Scenario: Turn finished
- **WHEN** a registered session fires `Stop`
- **THEN** the live status shows "done" and is dismissed after 15 minutes

#### Scenario: Next prompt within the window
- **WHEN** a registered session fires `Stop` and, 5 minutes later, `UserPromptSubmit`
- **THEN** the same activity shows working again and is not dismissed

#### Scenario: Plan carried to the next turn
- **WHEN** a turn ends with a todo list at 3/7 and the user sends the next prompt
- **THEN** the new turn's live status still shows `☑ 3/7`; a list at 7/7 would not carry over

#### Scenario: Turn ends while agents work in the background
- **WHEN** a registered session fires `Stop` with a `subagent` item still running in `background_tasks`
- **THEN** the live status keeps showing working, and shows done on the later `Stop` with no agent work in flight

#### Scenario: Waiting alerts once
- **WHEN** a registered session on an iPhone asks for a tool permission with the app in the background, and a step update follows while it waits
- **THEN** the update to waiting lights the screen with the session title, "waiting for you" and a sound, and the step update is silent

### Requirement: Live status and mute
The daemon MUST NOT send live status updates for a muted session or profile; when a registered session becomes muted, the daemon SHALL end its live status and drop the registration.

#### Scenario: Muting a working session
- **WHEN** the user mutes a session with a live status
- **THEN** the live status ends at the next update and no further updates are sent

### Requirement: Live status protocol
The protocol SHALL have `live.register { sessionId, platform, fcmToken, activityToken?, relay?, palette?, paletteLight?, showTask? }` (replies `ack`, replacing an earlier registration of the same session) and `live.unregister { sessionId }` (replies `ack`). `palette` carries the app theme colors used by the live status (`background`, `text`, `textMuted`, `accent`, `success`, `warning`); the daemon SHALL keep it with the registration and include it as `palette` in the props of every update it sends for that registration. `paletteLight` (also in the follow device) carries the colors for the light system appearance and is kept and echoed the same way; the app sends its theme for the appearance the theme belongs to and the default light or dark theme for the other. The props SHALL also carry `glyphs` (newest first, at most five), `pending` (`{ requestId, tool, allow, deny }` or `null`), `hint`, `tasks` (the translated counts of running subagents and background tasks, empty when none), `current` (the current step's tool and sanitized target, empty when none) `progress` (`{ done, total }` of the todo list, or `null`), `activity` (the translated phrase, empty when none), `task` (the opted-in current task, empty otherwise), `notifiedAt` (when the update was sent, epoch milliseconds, 0 when unknown), `link` (the session's deep link, empty when unknown), `labels` (`{ working, waiting, total, notified, finished, open }` translated, or `null`), `summary` (the translated counts of the other sessions sharing the activity, empty when it shows one session), `steps` (the number of tool calls in the turn, which drives the waves of the working mark in the Dynamic Island; 0 when unknown) and `agent` (the session's agent id, absent from older daemons; an id the app does not know reads as absent), all with defaults so older daemons and apps interoperate. A worst-case update MUST stay under the APNs 4 KB payload limit. `showTask` (also in the follow device) turns the current task on for that phone; a registration without `palette` or `showTask` SHALL keep the values the session's registration already had. Registrations MAY be kept in memory only. `auth.ok` SHALL carry `live.shared: true` in daemons that group the registrations sharing one activity token (see One live status per computer).

#### Scenario: New activity for the same session
- **WHEN** the app registers a second live status for a session
- **THEN** the daemon keeps only the latest registration

#### Scenario: Palette echoed
- **WHEN** the app registers with a palette and the daemon later sends a "waiting" update
- **THEN** the update's props carry the same palette

#### Scenario: Older app without a palette
- **WHEN** the registration has no palette
- **THEN** the props are sent without one and the widget renders with its dark defaults

#### Scenario: Pending in the props
- **WHEN** a tool permission is pending for a registered session
- **THEN** the props carry `pending` with the request id, the tool name and the translated Allow / Deny labels, and nothing else about the request

#### Scenario: Older daemon without current or progress
- **WHEN** the app parses props without `current` or `progress`
- **THEN** they default to `''` and `null`

#### Scenario: Older app without showTask
- **WHEN** an app that does not know the setting registers a live status
- **THEN** no task is sent and the props carry the phrase only

#### Scenario: Agent in the props
- **WHEN** the daemon sends an update for a session whose profile runs Codex
- **THEN** the props carry `agent: "codex"`

#### Scenario: Unknown agent id
- **WHEN** the app parses props with an agent id it does not know
- **THEN** the agent reads as absent and the card shows the app mark

#### Scenario: Light palette echoed
- **WHEN** the app registers with `palette` and `paletteLight`
- **THEN** every update's props carry both

#### Scenario: Older daemon without shared activities
- **WHEN** the app connects to a daemon whose `auth.ok` has no `live.shared`
- **THEN** the app starts one activity per session, as before

### Requirement: One live status per computer
With a daemon that announces `live.shared`, the iPhone SHALL show at most one Live Activity per computer: a session that starts its live status while the computer already has an activity on the phone SHALL join it, registered with that activity's push token. The daemon SHALL treat the iOS registrations of one phone that share an activity token as one activity: every update shows the session that needs the user first (waiting, then a finished turn inside its done window, then working; among equals, the latest change), with `summary` counting the others by state ("2 working · 1 waiting"); `link` and the tap open that session, and the Deny / Allow buttons answer its pending permission. An update alerts (see Live status updates) only when the session that needs the user is the one the activity shows. When a session leaves (its done window passes, it closes or it is muted) the activity shows the next one, and it ends only with the last. When the app registers a session with a new token for the same activity, every session sharing the old token SHALL move to the new one. A followed session that starts a turn while the phone already has an activity of that computer SHALL join it instead of starting another by push. Without `live.shared` (older daemons), and on Android, the live status stays one per session.

The app SHALL keep that across app restarts, reconnects and over-the-air reloads. It SHALL persist which activity belongs to which session (several sessions may name the same activity) and, when it connects and when it returns to the foreground, SHALL compare that record with the activities iOS still has: it adopts the activity of each session that is working, waiting or inside its done window (updating it and registering it again with the daemon). It SHALL also adopt an activity that no record names when its deep link names a followed session that is working or waiting and has no activity yet (one started by push). It MUST end every other activity of the app, including any it cannot match to a session, and MUST end a shared activity only when no session it follows is left.

#### Scenario: App killed and reopened
- **WHEN** a session has a live status, the app is killed, reopened, and the session keeps working
- **THEN** the existing activity is adopted and no second one is started

#### Scenario: Orphan from an older run
- **WHEN** iOS still shows an activity that no saved record names and whose deep link names no followed session
- **THEN** the app ends it on its next connect

#### Scenario: Activity started by push
- **WHEN** the daemon started a Live Activity by push for a followed, working session and the app then connects
- **THEN** the app adopts that activity, registers its token with the daemon, and no second activity appears

#### Scenario: Over-the-air reload
- **WHEN** an update is applied and the JavaScript restarts while two sessions of the same computer work
- **THEN** both still share their one activity and no second one appears

#### Scenario: Three sessions, one activity
- **WHEN** three followed sessions of the same computer work and one of them asks for a permission
- **THEN** the Lock Screen shows one activity, on the waiting session with Deny / Allow and "2 working" as its summary, and it alerts

#### Scenario: Shown session finishes, another still works
- **WHEN** the activity shows session A working, session B also works, and A finishes
- **THEN** the activity shows A as done with "1 working", alerts, and once A's done window passes it shows B

#### Scenario: Last session leaves
- **WHEN** the only session left in the activity closes
- **THEN** the activity ends

### Requirement: Android live status drawn by the app
An Android app that can draw the live status itself SHALL send `androidDataMessages: true` in `live.register`. For such a registration the daemon SHALL send each update as an FCM data message, with no `notification` block. Its `data` has `sessionId`, `event: "live"` and `live`, the JSON of `{ event, props }` (`LiveDataMessageSchema`). The message SHALL have `collapseKey` `live-<sessionId>` and priority `normal` for working updates and `high` otherwise (waiting, done, closed or an end), like `apns-priority`. A registration without the flag MUST keep the system-drawn notification.

The app SHALL draw the notification itself, whether it is in the foreground, in the background or closed:
- the per-session identifier, so each update replaces the last, on the low-importance "Live status" channel;
- the title and body of `liveNotificationText`;
- ongoing while working or waiting;
- when `pending` is set, **Allow** and **Deny** actions labeled with `pending.allow` and `pending.deny`.

An action SHALL answer with `permission.respond` over a short-lived connection without opening the app. On success, the notification SHALL drop its actions at once. On failure, the app SHALL open the session when it is running; with the app closed, the buttons stay so the user can try again. One tap MUST answer the request once, even when Android delivers it to both the background task and the app. When the app's binary cannot run background tasks, the actions SHALL open the app and answer from there. Tapping the notification MUST open the session.

#### Scenario: Allow from the Android notification
- **WHEN** a registered session on an Android phone with `androidDataMessages` waits for a tool permission and the user taps Allow on the live status notification while the app is closed
- **THEN** the app answers `permission.respond` `allow` for that request in the background, the notification loses its buttons and then shows working once the daemon resolves it

#### Scenario: Older app
- **WHEN** an Android app registers without `androidDataMessages`
- **THEN** the daemon keeps sending the system-drawn notification with the per-session tag

#### Scenario: Translated buttons
- **WHEN** the daemon speaks pt-BR and a permission is pending
- **THEN** the Android notification's actions read "Permitir" and "Negar"

### Requirement: Follow a session
When the daemon announces `live.follow` and "Live status" is on, the session's More options menu and the session list's action sheet SHALL offer **Follow live status** / **Stop following**. A followed session SHALL show a "following" mark, with an accessible label, on its row and in its header. Following SHALL start the live status at once when the session is working or waiting; an idle session shows nothing until its next turn.

While a session is followed, each new turn (`UserPromptSubmit`) SHALL start its live status on that phone, even with the app in the background or closed. This happens only when the session has no live status yet, no app is in the foreground (the app in front starts its own), and neither the session nor its profile is muted. It starts:
- on Android, as the app-drawn notification, with the updates that follow;
- on iOS, when the phone already has an activity of this computer (and the daemon shares activities), by joining it;
- otherwise on iOS 17.2 or later, as a Live Activity started by push with the phone's push-to-start token. The start payload SHALL ask iOS for the activity's update token right away (iOS 18+). When iOS hands the app that token in the background, the app SHALL register it with the daemon without opening its screens, over a short-lived authenticated connection, so the activity gets the same updates (steps, counts, waiting with Deny / Allow, done, end) as one started from the app. Until a token arrives the daemon keeps the status but sends no update. A registration without theme colors SHALL keep the colors the session's live status already had;
- on older iOS, or before the app sent a push-to-start token, as a regular push "Session working" with the profile name, like the other notifications.

A session SHALL stop being followed when the user taps Stop following, when it ends, or after 12 hours without a turn. Turning "Live status" off SHALL stop following every session and turn auto-follow off. Follows MUST survive daemon restarts. The push-to-start payload follows the live status content rules. The fallback push carries only the state, the profile name and the session id. Texts MUST be translated.

#### Scenario: Follow a session working on the computer
- **WHEN** a session is working after a prompt typed on the computer and the user taps Follow live status in its menu
- **THEN** its live status starts and the session row shows the following mark

#### Scenario: Desktop turn with the app closed (Android)
- **WHEN** a followed session gets a prompt from the computer while the Android app is closed
- **THEN** the live status notification appears and keeps updating until the turn is done

#### Scenario: Desktop turn with the app in the background (iOS)
- **WHEN** a followed session gets a prompt from the computer, the iPhone runs iOS 18 and the app is in the background
- **THEN** a Live Activity for that session starts from the push, and the next time the app runs it adopts that activity instead of starting another

#### Scenario: Push-started activity keeps updating with the app closed (iOS)
- **WHEN** a followed session gets a prompt from the computer while the iPhone app is closed, and iOS hands the new activity's token to the app in the background
- **THEN** the activity shows the current step, glyphs and counts within the usual throttle, without the app being opened

#### Scenario: Permission on a push-started activity
- **WHEN** a session whose Live Activity was started by push asks for a tool permission
- **THEN** the activity turns to "Waiting for you" with Deny / Allow, and tapping Allow answers the request without opening the app

#### Scenario: Push-started activity ends
- **WHEN** the turn of a push-started activity finishes, or its session closes
- **THEN** the activity shows done (and is dismissed after 15 minutes without a new turn) or ends at once, like one started from the app

#### Scenario: Colors kept
- **WHEN** the app registers a push-started activity's token from the background without theme colors
- **THEN** the updates keep the colors the follow carried

#### Scenario: Older iOS
- **WHEN** a followed session starts a turn on an iPhone without a push-to-start token
- **THEN** the phone receives the push "Session working" with the profile name, and tapping it opens the session

#### Scenario: Stop following
- **WHEN** the user taps Stop following
- **THEN** the mark disappears and later turns from the computer start no live status

#### Scenario: Idle for 12 hours
- **WHEN** a followed session has no turn for 12 hours
- **THEN** it is no longer followed

#### Scenario: Muted
- **WHEN** a followed session's profile is muted and the session starts a turn
- **THEN** no live status starts and no push is sent

#### Scenario: Daemon restart
- **WHEN** the daemon restarts and a followed session then starts a turn with the app closed
- **THEN** the live status starts as before the restart

#### Scenario: Followed turn joins the activity
- **WHEN** a followed session gets a prompt from the computer while another session of that computer already has an activity on the iPhone
- **THEN** no second activity is started by push; the existing one follows both

### Requirement: Auto-follow new sessions
The profile's details sheet SHALL have a **Follow new sessions** switch (live status), off by default and kept by the daemon for this phone. While it is on, every new session of that profile SHALL be followed on this phone as if the user had tapped Follow live status.

#### Scenario: New session from the computer
- **WHEN** "Follow new sessions" is on for the profile "Work" and a new session of "Work" starts on the computer
- **THEN** the session shows the following mark, and its first turn starts the live status on the phone

### Requirement: Follow protocol
The protocol SHALL have:
- `live.follow { sessionId, device }`;
- `live.unfollow { sessionId, fcmToken }`;
- `live.autoFollow { profileId, enabled, device }`;
- `live.follows { device }`.

Each SHALL be replied with `live.followed { sessionIds, autoFollowProfiles }` for that phone. `device` is `{ platform, fcmToken, relay?, startToken?, startRelay?, palette?, androidDataMessages? }`: `startToken` is the iOS push-to-start token, and `startRelay` the relay grant that seals it. Every message carrying `device` SHALL refresh the stored delivery data of that phone. Following an ended or unknown session SHALL fail with `not_found`. `auth.ok` SHALL carry `live: { follow: true }` in daemons that support it; without it the app MUST NOT offer Follow. The daemon SHALL keep the follows per phone in a file written atomically.

#### Scenario: Refresh on connect
- **WHEN** the app connects and sends `live.follows` with a new FCM token
- **THEN** the daemon stores the new token for that phone and replies with its followed sessions

#### Scenario: Older daemon
- **WHEN** `auth.ok` has no `live` field
- **THEN** the app shows no Follow item and no mark
