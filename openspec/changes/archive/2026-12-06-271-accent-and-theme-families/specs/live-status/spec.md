## MODIFIED Requirements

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
