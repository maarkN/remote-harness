# protocol Specification

## Purpose
Defines the contract for the messages exchanged over WebSocket between the mobile app and the daemon, with runtime validation on both sides.

## Requirements

### Requirement: Message envelope
Every message SHALL be a JSON object with a discriminating `type` field. Client messages that expect a response MUST carry an `id`; daemon responses MUST carry `replyTo` with that `id`.

#### Scenario: Correlated response
- **WHEN** the client sends `sessions.list` with `id` "abc"
- **THEN** the daemon responds with `sessions.snapshot` with `replyTo` "abc"

#### Scenario: Typed error
- **WHEN** a request fails
- **THEN** the daemon responds with `error` carrying `replyTo`, `code` and `message`

### Requirement: Tolerant validation
The parser SHALL reject malformed messages by returning an error result, without throwing, and SHALL ignore unknown fields.

#### Scenario: Invalid message
- **WHEN** `{"type":"session.input"}` arrives without `sessionId`
- **THEN** the parser returns a validation error and the process keeps running

#### Scenario: Extra field
- **WHEN** a valid message arrives with one extra field
- **THEN** the message is accepted and the extra field is discarded

### Requirement: Message catalog
The protocol SHALL define the client messages `auth`, `sessions.list`, `session.subscribe`, `session.unsubscribe`, `session.history`, `session.input` (with its delivery `mode`: `now`, `queue` or `auto`), `session.key`, `session.setMode`, `session.close`, `attachment.upload`, `permission.respond`, `permission.answer`, `queue.update`, `queue.remove`, `queue.restore`, `queue.sendNow`, `queue.flush`, `device.register`, `device.unregister`, `files.search`, `commands.list`, `projects.list`, `directories.list`, `models.list`, `provider.status`, `session.start` (with an optional `model` and an optional `prompt`, the non-empty first prompt of the new session), `session.resume`, `worktree.inspect`, `worktree.cleanup`, `pane.subscribe`, `pane.unsubscribe`, `pane.focus`, `settings.mute`, `app.visibility`, `daemon.update.check`, `daemon.update.start`, `schedules.list`, `schedule.create`, `schedule.update`, `schedule.remove`, `schedule.run` and `ping`; and the server messages `auth.ok`, `sessions.snapshot`, `session.updated`, `session.removed`, `session.queue`, `transcript.entry`, `transcript.page`, `pane.frame`, `permission.request`, `permission.resolved`, `session.state`, `session.started`, `subagent.updated`, `files.results`, `commands.results`, `projects.results`, `directories.results`, `models.results`, `provider.info`, `attachment.uploaded`, `worktree.info`, `daemon.update.info`, `schedules.result`, `schedules.updated`, `ack`, `error` and `pong`. `session.started` is the reply to `session.start` and carries `paneId` and `sessionId` (`string | null`): `sessionId` is `null` when the new session has not registered against the pane yet. `models.results` carries the profile id, the `ModelInfo` list (id, name, context length, prompt and completion prices in USD per million tokens, `tools`, `reasoning` and `caching` flags), when it was fetched and whether it is stale; `provider.info` carries the profile id, `hasKey` and the credits (`total`, `used`) or `null`. `daemon.update.info` carries the daemon's update info (version, channel, last check, available update, blocker, `busy`, last run) and is both the reply to `daemon.update.check` / `daemon.update.start` and the broadcast of run progress; `auth.ok` MAY carry `update: { channel }` when the daemon supports these messages, and `schedules: true` when it supports the schedule messages. `schedule.create` and `schedule.update` carry a schedule input (title, prompt, target, when, enabled) validated by the schema; `schedules.result` (the reply to `schedules.list`) and `schedules.updated` (broadcast after any change or run) carry the full list of schedules with their next run and last outcome. No message SHALL carry a provider key.

#### Scenario: Unknown type
- **WHEN** a message arrives with a `type` outside the catalog
- **THEN** the parser returns an `unknown_type` error

#### Scenario: Queue messages
- **WHEN** a client sends `queue.sendNow` with a session id and an item id
- **THEN** the message is accepted, and one with a `mode` outside `now`, `queue`, `auto` on `session.input` is rejected with `bad_request`

#### Scenario: Forget a phone
- **WHEN** a client sends `device.unregister` with its FCM token
- **THEN** the message is accepted and the daemon drops that token

#### Scenario: Focus a pane
- **WHEN** a client sends `pane.focus` with a session id
- **THEN** the message is accepted and answered with `ack` once the pane is selected

#### Scenario: Provider messages
- **WHEN** a client sends `models.list` with a profile id
- **THEN** the message is accepted and the daemon answers `models.results` with the models, `fetchedAt` and `stale`

#### Scenario: Daemon update messages
- **WHEN** a client sends `daemon.update.start` with channel `main`
- **THEN** the message is accepted, and one with a channel outside `main`, `development` is rejected with `bad_request`

#### Scenario: New session registers before the reply
- **WHEN** a client sends `session.start` and the launched pane's `SessionStart` hook registers within the daemon's wait window
- **THEN** the daemon answers `session.started` with that pane's `paneId` and the registered `sessionId`

#### Scenario: New session still starting
- **WHEN** a client sends `session.start` and no session has registered against the launched pane by the end of the wait window
- **THEN** the daemon answers `session.started` with `paneId` and `sessionId: null`

#### Scenario: New session with a first prompt
- **WHEN** a client sends `session.start` with `prompt` "Review the open PR"
- **THEN** the message is accepted, and one with an empty `prompt` is rejected with `bad_request`

#### Scenario: Schedule messages
- **WHEN** a client sends `schedule.create` with a title, a prompt, a session target and a repeating time on weekdays
- **THEN** the message is accepted, and one with a time outside `HH:MM` or a weekday outside 0–6 is rejected with `bad_request`

### Requirement: Protocol version
The protocol version SHALL be 2. The connection preface carries the preface version and the device's `auth` (its first message in the encrypted channel, without any token) SHALL include `protocolVersion` and MAY include `app { version, runtime?, update? }` (the app version, the runtime version of its native build and the OTA update id it runs, at most 32, 64 and 64 characters); an `app` that does not validate SHALL be dropped and the `auth` accepted without it; the daemon MUST close a connection whose preface version it does not speak with 4002, and answer an `auth` with a different major with a `protocol_mismatch` error and close the connection.

#### Scenario: Incompatible version
- **WHEN** the app sends `protocolVersion` 3 and the daemon speaks version 2
- **THEN** the daemon responds with `error` `protocol_mismatch` and closes the connection

#### Scenario: Auth without token
- **WHEN** a client sends `{"type":"auth","id":"1","protocolVersion":2}`
- **THEN** the message is accepted by the parser

#### Scenario: Auth with the app build
- **WHEN** a client sends `{"type":"auth","id":"1","protocolVersion":2,"app":{"version":"1.2.2","runtime":"a1b2c3"}}`
- **THEN** the parser accepts it with that `app`

#### Scenario: Malformed app build
- **WHEN** a client sends `auth` with `"app":{"version":42}`
- **THEN** the parser accepts the `auth` without `app`

### Requirement: Image attachment messages
`attachment.upload` SHALL carry `sessionId`, `mimeType` (`image/jpeg`, `image/png`, `image/webp` or `image/gif`) and non-empty base64 `data`, and is answered with `attachment.uploaded` carrying `attachmentId`. `session.input` SHALL accept optional `attachmentIds` (1 to 4 ids) and an empty `text`. The error codes SHALL include `unsupported_media`.

#### Scenario: Upload message
- **WHEN** the client sends `attachment.upload` with `mimeType` "image/png" and base64 data
- **THEN** the message parses

#### Scenario: Unsupported type in the schema
- **WHEN** the client sends `attachment.upload` with `mimeType` "application/pdf"
- **THEN** the parser returns a `bad_request` error

#### Scenario: Too many attachments
- **WHEN** `session.input` carries 5 attachment ids
- **THEN** the parser returns a `bad_request` error

### Requirement: Transcript image messages
`user` and `tool_result` transcript entries SHALL carry `images`, a list of image refs with `id`, `mediaType` and `bytes`, defaulting to an empty list when absent. The client SHALL be able to send `transcript.image` with `sessionId`, an optional `agentId` and `imageId`, answered with `transcript.image` carrying `imageId`, `mediaType` and base64 `data`. Images larger than `MAX_TRANSCRIPT_IMAGE_BYTES` (5 MB) MUST be answered with `too_large`.

#### Scenario: Entry without images
- **WHEN** a `transcript.entry` with a `user` entry and no `images` field is validated
- **THEN** it is valid and `images` is an empty list

#### Scenario: Image request
- **WHEN** the client sends `transcript.image` with `sessionId` "s1" and `imageId` "12.0"
- **THEN** the message is valid and the daemon answers `transcript.image` with the image's media type and data

### Requirement: Live status palette
`LiveStatusProps` SHALL accept an optional `palette` object with the hex colors `background`, `text`, `textMuted`, `accent`, `success` and `warning`, and `live.register` SHALL accept the same optional `palette`. Messages without it MUST keep parsing.

#### Scenario: Registration with a palette
- **WHEN** the app sends `live.register` with `palette.accent` "#E8A33D"
- **THEN** the message parses and the palette is available to the daemon

#### Scenario: Props without a palette
- **WHEN** a daemon sends `LiveStatusProps` without `palette`
- **THEN** the props parse with `palette` undefined

### Requirement: Close and worktree messages
The protocol SHALL define the client messages `session.close { sessionId, worktree? }` (answered with `ack` carrying `{ closed: 'exited' | 'killed' | 'already', worktree?: 'deleted' | 'kept' }`), `worktree.inspect { sessionId }` (answered with `worktree.info { worktree: WorktreeInfo | null }`) and `worktree.cleanup { sessionId, action }` (answered with `ack`). `WorktreeInfo` SHALL carry `path`, `branch` (nullable), `mainRoot`, `dirty` and `unpushed` (non-negative integers). `action` and the `worktree` option SHALL be one of `delete`, `push-delete`, `discard-delete`.

#### Scenario: Close with cleanup
- **WHEN** the client sends `session.close` with `worktree: "push-delete"`
- **THEN** the message parses

#### Scenario: Unknown action
- **WHEN** the client sends `worktree.cleanup` with `action: "wipe"`
- **THEN** the parser returns a `bad_request` error

### Requirement: Daemon diagnostics
The daemon SHALL log every rejected WS request with its message type and error code and without its payload or message, keep the last 50 rejections in memory as `{ at, type, code }`, and answer `diagnostics.errors` with `diagnostics.result { daemonVersion, errors, devices }`, errors most recent first, `devices` each paired device's `{ id, platform, lastSeen, current, app? }` without its name. It SHALL answer `diagnostics.logs` with `diagnostics.logs.result { files }`, one `{ name, text, truncated }` per log file present, scrubbed as error-reports "Computer logs" says.

#### Scenario: Recent rejections
- **WHEN** a `session.start` was rejected with `invalid_cwd` and the app sends `diagnostics.errors`
- **THEN** the reply lists `{ type: "session.start", code: "invalid_cwd" }` with its time, and no path

#### Scenario: Older daemon
- **WHEN** the daemon does not know `diagnostics.errors`
- **THEN** it answers `unknown_type` and the app hides the option to include the computer's errors

#### Scenario: Logs
- **WHEN** the app sends `diagnostics.logs` and the daemon has `daemon.log` and `update.log`
- **THEN** it answers `diagnostics.logs.result` with those two files, scrubbed

#### Scenario: Devices in the diagnostics
- **WHEN** a phone that authenticated with app 1.2.2 sends `diagnostics.errors`
- **THEN** the reply's `devices` has its ID with `current: true` and `app.version` "1.2.2", and no device name

### Requirement: Agent mode on sessions
`Session` SHALL carry `approvalPolicy`: the Codex approval policy of the session (`on-request`, `never`, `untrusted`, `granular`, or another value Codex reports), `null` for Claude Code sessions and until known; and `permissionProfile`: the Codex permission profile (`:read-only`, `:workspace`, `:danger-full-access` or a named profile), `null` for Claude Code sessions and until known. Both MUST default to `null` so messages from older daemons stay valid. `permissionMode` keeps describing Claude Code sessions. The protocol SHALL define the Codex presets the app may request with `session.setMode`: `read-only` and `workspace`; full access is never one of them.

#### Scenario: Older daemon
- **WHEN** an app parses a session without `approvalPolicy` or `permissionProfile`
- **THEN** it reads `approvalPolicy: null` and `permissionProfile: null`

#### Scenario: Codex presets
- **WHEN** the app lists the Codex presets it can request
- **THEN** they are `read-only` and `workspace`

### Requirement: Paths, devices and lean traffic messages
The protocol SHALL define the client messages `devices.list`, `devices.revoke { deviceId }`, `devices.rename { deviceId, name }` (the name trimmed and 1–64 characters long) and `pairing.create`, and the server messages `devices.result { devices }` (each `{ id, name, platform, pairedAt, lastSeen, current, app? }`, times as ISO strings, `lastSeen` nullable, `app` the last app build the device authenticated with, absent until it sends one), `pairing.code { url, expiresAt, id? }`, `pairing.progress { id, state, code? }` (`state` is `presented`, with the six-digit `code`, `paired` or `locked`), `daemon.paths { addresses, relay, relays }` (also carried by `auth.ok` as `paths`), `transcript.entries { sessionId, agentId?, entries }`, `pane.diff { sessionId, cols, rows, lineCount, scroll?, lines }` and `session.changed { sessionId, set, unset }`. `transcript.entries` replaces `transcript.entry`. The channel close codes SHALL include 4007 (device revoked), 4011 (the confirmation code is shown on the computer), 4012 (wrong confirmation code) and 4013 (pairing code burned by wrong confirmation codes), which the app treats as final for that connection.

#### Scenario: Revoke message
- **WHEN** a client sends `devices.revoke` without `deviceId`
- **THEN** the parser rejects it with `bad_request`

#### Scenario: Session delta
- **WHEN** the daemon sends `{"type":"session.changed","sessionId":"s","set":{"state":"running"},"unset":[]}`
- **THEN** the app's parser accepts it

#### Scenario: Rename message
- **WHEN** a client sends `devices.rename` with a name of only spaces, or of 65 characters
- **THEN** the parser rejects it with `bad_request`

#### Scenario: Pairing progress
- **WHEN** the daemon sends `{"type":"pairing.progress","id":"abc","state":"presented","code":"123456"}`
- **THEN** the app's parser accepts it

### Requirement: Permission requests carry whether rules apply
`PermissionRequestInfo` SHALL carry `rules`: whether the agent accepts always-allow rules with the answer (`true` for Claude Code, `false` for Codex). It MUST default to `true` so requests from older daemons stay valid.

#### Scenario: Older daemon request
- **WHEN** an app parses a permission request without `rules`
- **THEN** it reads `rules: true`

### Requirement: Agent ids
The protocol SHALL know the agent ids `claude`, `codex`, `gemini`, `kimi` and `qwen` on profiles and sessions. An agent id the parser does not know MUST read as absent (Claude Code) instead of rejecting the profile, the session or the message that carries it.

#### Scenario: Gemini session
- **WHEN** a `sessions.snapshot` carries a session with `agent: "gemini"`
- **THEN** it parses with agent `gemini`

#### Scenario: Future agent
- **WHEN** a `sessions.snapshot` carries a session with `agent: "future-cli"`
- **THEN** the message parses and that session has no agent
