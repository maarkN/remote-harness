# subagents Specification

## Purpose
Shows the subagents and background tasks of each session, nested under the parent session.

## Requirements

### Requirement: Subagent discovery
The daemon SHALL list the subagents of each session with `agentId`, `agentType`, `description`, `state` (`running` or `done`), `updatedAt`, `startedAt` (when the subagent was first seen: the transcript file's creation time when known, otherwise the discovery time; `null` when unknown) and `toolCount` (the tool uses in its transcript so far), based on the subagent transcript files and the `SubagentStop` hook, sending `subagent.updated` on every change. The tool count SHALL be kept incrementally, reading only what was appended to the transcript since the last change, and the transcript format MUST stay inside the transcript parser. Agents of a workflow run, whose transcripts live under `subagents/workflows/<run>/` instead of the subagents folder itself, SHALL be discovered the same way and carry `workflowRunId` (the run folder's name) and `workflowPhase` (the phase their meta file names, when it does); subagents outside a run MUST NOT carry either.

#### Scenario: Subagent started
- **WHEN** a new `agent-*.jsonl` appears in the session's subagents folder
- **THEN** clients receive `subagent.updated` with `state: "running"`, a `startedAt` and `toolCount: 0`

#### Scenario: Subagent finished
- **WHEN** `SubagentStop` arrives for the agent
- **THEN** clients receive `subagent.updated` with `state: "done"`, keeping `startedAt` and the final `toolCount`

#### Scenario: Tool uses counted
- **WHEN** the subagent transcript grows by lines that carry two tool uses
- **THEN** `toolCount` grows by 2 without the daemon reading the earlier lines again

#### Scenario: Agent of a workflow run
- **WHEN** `subagents/workflows/wf_12/agent-a1.jsonl` appears with a meta file naming `workflowPhase: "Review"`
- **THEN** clients receive `subagent.updated` for `a1` with `state: "running"`, `workflowRunId: "wf_12"` and `workflowPhase: "Review"`, and a later `SubagentStop` for `a1` keeps both

### Requirement: Subagent transcript
`session.subscribe` with `agentId` SHALL stream the subagent transcript with the same rules as the main transcript, for agents of a workflow run too (their file under the run folder).

#### Scenario: Open a subagent
- **WHEN** the user taps a subagent
- **THEN** they see the subagent conversation in read-only mode

#### Scenario: Open an agent of a workflow run
- **WHEN** the user taps an agent listed under a workflow card
- **THEN** they see that agent's conversation, read from `subagents/workflows/<run>/agent-<id>.jsonl`

### Requirement: Background tasks
The session SHALL expose `backgroundTasks` with the background tasks reported in the last `Stop` or `SubagentStop` that carries `background_tasks` (a `SubagentStop` without the field leaves the count unchanged).

#### Scenario: Background command
- **WHEN** `Stop` reports a background task
- **THEN** the session appears in the list with a "background" badge and the task count

#### Scenario: Agent of a workflow stops
- **WHEN** a `SubagentStop` arrives with `background_tasks` listing one remaining workflow
- **THEN** the session's `backgroundTasks` becomes 1 and its state does not change

### Requirement: Nesting in the app
The app SHALL show a session's subagents inside its card in the session list, on the card's state line, as state icons: at most three, running first and then the most recently updated, each drawn with its state's symbol and color (see "Subagent outcome and badges"), followed by "+N" for the others and, when some of those others run, "(M running)" counting only the hidden ones. The list MUST NOT draw subagent lines between cards. The icons SHALL be one button, announced with the number of subagents and the count per state, that opens the Subagents sheet over the list. A workflow run's agents are subagents of the session and SHALL show like any other; the workflow card stays in the conversation. The session screen MUST NOT show a strip of subagents; instead, when the session has subagents, the More options menu SHALL offer **Subagents (N)**, or **Subagents (N · M running)** while any runs, and the menu button SHALL show a dot in the text color while any subagent runs (running is never drawn in the accent). Selecting the item SHALL open a sheet listing the subagents sorted running first, each row with its label, a state pill, the elapsed time (live while running, the total once done, omitted when the start is unknown) and the tool count when above zero; tapping a row SHALL open that subagent's conversation.

#### Scenario: List
- **WHEN** the session has two running subagents
- **THEN** its card shows two running icons on the state line and nothing is drawn between it and the next card

#### Scenario: More subagents than icons
- **WHEN** a session has six subagents, five of them running
- **THEN** the card shows three running icons and "+3 (2 running)"

#### Scenario: Open from the list
- **WHEN** the user taps the subagent icons of a card
- **THEN** the Subagents sheet opens over the list, and tapping a row opens that subagent's conversation

#### Scenario: Menu and sheet
- **WHEN** a session has five subagents, two of them running
- **THEN** the More options menu reads "Subagents (5 · 2 running)", the menu button has a dot in the text color, and selecting it opens the sheet with the running ones first

#### Scenario: No subagents
- **WHEN** a session has no subagents
- **THEN** the card shows no icons, the menu has no Subagents item and the button shows no dot

### Requirement: Subagent names
The daemon SHALL send `description` and `agentType` only as trimmed, non-empty strings (else `null`). While either is missing, or the agent belongs to a workflow run whose phase is not known yet, it SHALL read the subagent's meta file (next to its transcript) again on later activity. Without a description, it SHALL use the first line of the subagent's prompt (the first user message of its transcript), cut at 80 characters. The app SHALL label a subagent with the first trimmed, non-empty value of: description, agent type, "Subagent #N" (its position by start time in the session), and MUST NOT show an empty label. With a description, the agent type SHALL be shown on the row's secondary line.

#### Scenario: Meta file written late
- **WHEN** a subagent's transcript appears before its meta file, and the meta file is written later with the description "Review the diff"
- **THEN** the subagent's label becomes "Review the diff" on its next activity

#### Scenario: No description anywhere
- **WHEN** a subagent has no meta file and an empty prompt
- **THEN** the app labels it "Subagent #2" when it was the second one to start

### Requirement: Subagent outcome and badges
A subagent that ended SHALL carry `outcome: "failed"` when the parent's `Agent`/`Task` tool result for it is an error, or its background task notification has status `failed`, and `outcome: "stopped"` when that status is `killed` or `cancelled`. The daemon SHALL look for it in the tail of the parent transcript after `SubagentStop`, more than once, because the result is written after the subagent stops. `state` SHALL stay `running` or `done`. The app SHALL show the state with text and a symbol, in theme colors that work in every theme:
- running: neutral (the text color on the raised surface), with a dot;
- "✓ done": success;
- "× failed": danger;
- "■ stopped": warning.

The badges SHALL appear in the Subagents sheet and the tablet inspector. The session list SHALL show the same states as icons in the same colors (a progress circle, a check, an × and a square, each in a circle), with the state in their accessible label. All labels MUST be translated.

#### Scenario: Failed subagent
- **WHEN** the parent's tool result for a subagent is an error
- **THEN** the subagent ends with `outcome: "failed"` and the app shows the red "× failed" badge

#### Scenario: Killed background subagent
- **WHEN** the task notification of a background subagent reports `<status>killed</status>`
- **THEN** the app shows the "■ stopped" badge in the warning color

#### Scenario: States in the list
- **WHEN** a session has a running, a done and a failed subagent
- **THEN** its card shows a neutral progress circle, a green check and a red ×, announced as "3 subagents: 1 running, 1 done, 1 failed"
