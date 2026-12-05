## MODIFIED Requirements

### Requirement: In-app offline demo
The app SHALL offer an offline demo that needs no computer: a fictional computer that lives only in the app's memory, reached through the app's normal connection code with an in-memory socket instead of the network. The demo daemon SHALL answer the WebSocket protocol with messages that pass the same `@remote-harness/protocol` validation as a real daemon's, after a Noise handshake with keys generated for that run only. The demo MUST NOT open any network connection for its data, MUST NOT save its computer or keys, and MUST NOT change the paired computers.

Every main screen SHALL work in the demo with fictional data: the session list with sessions waiting for a permission, running, idle and ended (read-only); a conversation with thinking, text, tool calls and their results; searching inside the conversations, from the session list and with find in conversation; answering the waiting permission request (allowing or denying it moves the session on with a fictional result); the raw terminal with the agent's prompt box and its mode line, which follows mode changes made in the app; subagents with their own transcripts; the session's changes and diffs; Settings (machine, paired devices, profiles, rules, approval log, computer permissions, daemon update). A prompt sent in the demo SHALL appear in the conversation and get a short fictional reply. A request the demo does not simulate (for example starting or resuming a session, attachments, shell commands, commit and push, adding a device) SHALL fail with a localized "not available in the demo" message instead of hanging.

#### Scenario: Open the demo
- **WHEN** the user taps **Try the demo** on the pairing screen with the phone in airplane mode
- **THEN** the session list shows the fictional sessions, one of them waiting for a permission

#### Scenario: Approve in the demo
- **WHEN** the user allows the waiting request in the demo
- **THEN** the request disappears, the session shows the tool's fictional result and becomes idle

#### Scenario: Terminal mode line
- **WHEN** the user switches a demo session to plan mode and opens its terminal
- **THEN** the terminal shows the plan mode line

#### Scenario: Search the demo conversations
- **WHEN** the user searches the demo's session list for a word of a demo conversation
- **THEN** the In conversations section lists that entry with the word highlighted

#### Scenario: Unsupported action
- **WHEN** the user tries to start a new session in the demo
- **THEN** the app says that it is not available in the demo
