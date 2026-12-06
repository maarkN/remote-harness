# error-reports Specification

## Purpose
Records the app's crashes, render errors and failed daemon requests in a scrubbed, size-capped log on the phone, and sends them (to Crashlytics, or as a "Report a problem" report) only with the user's consent, so problems can be diagnosed without leaking session content.

## Requirements

### Requirement: On-device error log
The app SHALL record JS crashes, unhandled promise rejections, render errors, failed daemon requests (error replies other than `unknown_type`, and timeouts) and daemon messages that fail validation against the protocol schemas (source `message`, with the message type and the parse code `bad_request` or `unknown_type`; also warned in the console in development builds) in a rotating log on the device with at most 50 entries. Recording MUST NOT send anything off the device. Each entry MUST contain only the allowlisted fields: time, source, error name, scrubbed message, scrubbed stack, request type, error code, route pattern and the app context (app version, runtime version, OTA update id and channel, platform, OS version, daemon version). Request errors MUST NOT carry the daemon's message.

#### Scenario: Failed request
- **WHEN** a `session.start` request is answered with `error` `invalid_cwd` and message "not a directory: /Users/me/secret"
- **THEN** the log gains an entry with source `request`, type `session.start` and code `invalid_cwd`, and without the message

#### Scenario: Rotation
- **WHEN** the log has 50 entries and another error happens
- **THEN** the oldest entry is dropped

#### Scenario: Daemon message that does not validate
- **WHEN** the daemon sends a `session.changed` whose `sessionId` is a number
- **THEN** the log gains an entry with source `message`, type `session.changed` and code `bad_request`, and the connection stays open

### Requirement: Scrubbing
Free text in an entry SHALL be scrubbed before it is stored: text between quotes or backticks, URLs, emails, file paths (except their base name) and long token-like runs MUST be replaced by placeholders, and messages and stacks MUST be cut to a fixed size. The route MUST be the route pattern, never the concrete path. A report MUST NOT contain prompts, transcript text, terminal output, commands, paths, project or session names, tokens or pairing data.

#### Scenario: Transcript text in an error
- **WHEN** an error message contains a transcript line in quotes and a path to the project
- **THEN** the stored and sent entry contains neither the transcript text nor the path

### Requirement: Consent
The app SHALL offer the preference Send automatically / Ask each time / Never in Settings, defaulting to Ask each time. Nothing MUST be sent without consent: native collection is off by default and is enabled only with Send automatically. With Never, the app MUST NOT send reports and MUST delete unsent native crash reports. On the launch after a crash, Send automatically sends the pending report, Ask each time shows a prompt with a preview of exactly what will be sent and the three choices, and Never discards it.

#### Scenario: Crash with Ask each time
- **WHEN** the app crashed in the previous run and the preference is Ask each time
- **THEN** on launch the app shows "The app closed unexpectedly. Send the report?" with the preview, and sends only if the user taps Send

#### Scenario: Never
- **WHEN** the preference is Never
- **THEN** no report is sent, unsent native reports are deleted, and the Send action of "Report a problem" is hidden

### Requirement: Report a problem
Settings SHALL open a "Report a problem" screen with a description field, attachments, an option to include the computer's recent rejected requests and the last app build it saw from each paired device, by ID and platform, without names (when the daemon supports `diagnostics.errors`), an option, off by default, to include the computer's logs (when the daemon supports `diagnostics.logs`, shown in full before sending), a preview of the report, and actions to send it, share it (a file on iOS, text on Android) or open a prefilled GitHub issue. Attachments SHALL be images and videos from the library or the camera, a screenshot taken by "Shake to report" and one audio note recorded on the screen (record, stop, play, remove), each listed with a remove action, within 25 MB in total: an attachment that would pass the limit MUST be refused with a message. The screen MUST say, next to Send, that attachments may show what is on the screen. Send SHALL upload the report as one zip (`report.json`, `computer-logs.txt` when included, and the attachments) to `https://remoteharness.app/api/reports` and, once accepted, show the report ID, which the GitHub issue link then includes; a failed upload SHALL say so and keep everything for another try. Send MUST be hidden with the "Never" preference. All texts MUST be translated.

#### Scenario: Share without Firebase
- **WHEN** the build has no Firebase and the user taps Share
- **THEN** the share sheet opens with the report

#### Scenario: Send with attachments
- **WHEN** the user describes the problem, adds a photo and an audio note, turns on the computer's logs and taps Send
- **THEN** one zip with `report.json`, `computer-logs.txt`, the photo and the audio is uploaded, the screen shows "Sent · report <ID>", and the GitHub link's body names that ID

#### Scenario: Too large
- **WHEN** the attachments add up to 20 MB and the user picks a 10 MB video
- **THEN** the video is not added and the screen says the report is limited to 25 MB

#### Scenario: Never
- **WHEN** the preference is Never
- **THEN** Send is hidden and Share and the GitHub link remain

#### Scenario: Which build the computer saw
- **WHEN** the user includes the computer's errors in a report and the computer answers with its devices
- **THEN** the report's `daemon` block lists each device's ID, platform, last seen and app version, and no device name

### Requirement: Render error fallback
A render error SHALL show a themed fallback screen with a "Try again" action instead of a blank app, and MUST be recorded in the log.

#### Scenario: Screen throws while rendering
- **WHEN** a screen throws during render
- **THEN** the fallback appears and the log gains an entry with source `render`

### Requirement: Shake to report
In release builds, while the app is in the foreground and the "Shake to report a problem" setting is on (off by default: iOS gives the shake to Undo while typing), shaking the phone (three accelerations above 2.3 g within one second) SHALL show a floating "Report a problem" button for 6 seconds, once per 3 seconds at most. Tapping it SHALL hide it, capture the current screen and open "Report a problem" with that screenshot attached. A shake while a text field has focus MUST be ignored. Development builds MUST NOT listen (the shake opens React Native's dev menu there), and neither may a device whose accelerometer is unavailable. The shake SHALL be read from the accelerometer only, which needs no permission; the Android app MUST NOT declare `android.permission.ACTIVITY_RECOGNITION`, which the sensors library declares for its pedometer. The setting SHALL be in Settings next to "Report a problem", which stays the way in without shaking. All texts MUST be translated.

#### Scenario: Shake
- **WHEN** a release build is in the foreground on a conversation and the user shakes the phone
- **THEN** the "Report a problem" button appears; tapping it opens the report screen with a screenshot of the conversation, without the button in it

#### Scenario: Turned off
- **WHEN** the setting is off and the user shakes the phone
- **THEN** nothing appears

#### Scenario: Walking
- **WHEN** the accelerometer reports one peak above 2.3 g
- **THEN** no button appears

#### Scenario: No activity recognition permission
- **WHEN** the Android release bundle is built
- **THEN** its merged manifest does not ask for `android.permission.ACTIVITY_RECOGNITION`, and the app asks for no permission to detect the shake

#### Scenario: Shake while typing
- **WHEN** the setting is on and the user shakes the phone while writing a prompt
- **THEN** no "Report a problem" button appears

### Requirement: Computer logs
The daemon SHALL answer `diagnostics.logs` with the tail of its log files (the last 256 KB of `daemon.log` and the last 32 KB of `daemon.err.log` and `update.log`, each under a header with its name, cut at a line start) after scrubbing them: in JSON log lines the values of keys naming secrets, tokens, keys, passwords, codes, authorization, cookies, prompts, text, input, output, commands or content are replaced by `[redacted]`; in every line emails, bearer and API tokens, IP addresses and runs of 32 or more token characters are replaced by placeholders, and the home folder by `~`. Missing files are skipped. The logs MUST NOT leave the computer except as this reply to the connection that asked, and MUST NOT carry session content or `command.run` input or output (which the daemon never logs).

#### Scenario: Secrets in a log line
- **WHEN** `daemon.log` has a line with `"token":"abc123…"`, an email and `/Users/me/project`
- **THEN** the reply shows `"token":"[redacted]"`, `[email]` and `~/project`

#### Scenario: Large log
- **WHEN** `daemon.log` is 2 MB
- **THEN** only its last 256 KB are sent, starting at a whole line, and the reply says it was cut
