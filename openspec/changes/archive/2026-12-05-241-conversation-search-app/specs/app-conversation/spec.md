## ADDED Requirements

### Requirement: Find in conversation
"Find in conversation" SHALL open a find bar above the conversation with a text field, the position of the current match ("3/12", "3/50+" while the daemon has more pages, "No matches"), a previous button (the next older match), a next button (the next newer match) and a close button. Its matches SHALL be the session's entries whose searchable text contains every word of the query as a whole word, case- and accent-insensitive, from the loaded entries, the device's history cache and the daemon's `transcript.search` for that session, merged without duplicates (same entry key) and ordered newest first; when the computer cannot be reached, the loaded entries and the cache answer alone. A new query SHALL go to its newest match. Going to a match SHALL load older pages of the conversation until the match's entry is loaded, scroll the conversation to it and outline it; going past the oldest known match SHALL ask the daemon for its next page first. Opening a session from a search hit SHALL open the find bar with the search's query, on that hit. Closing the bar SHALL remove the outline. All labels MUST be translated.

#### Scenario: Previous and next
- **WHEN** the user finds "pool" in a conversation that mentions it in three entries
- **THEN** the bar shows "1/3" with the newest entry outlined, and previous moves to the older entries, "2/3" then "3/3"

#### Scenario: Match outside the loaded pages
- **WHEN** the daemon reports a match older than the loaded entries and the user moves to it
- **THEN** older pages are loaded until it is in the conversation, and the conversation scrolls to it

#### Scenario: More pages on the daemon
- **WHEN** the daemon's first page has 50 matches and a next page
- **THEN** the bar counts "1/50+", and moving past the 50th match loads the next page

#### Scenario: Offline find
- **WHEN** the computer is unreachable and the user finds a word of a cached entry
- **THEN** the cached entry is a match and the conversation scrolls to it

## MODIFIED Requirements

### Requirement: Session options menu
Tapping the session title in the header, the More options button (⋮) or the folder in the row below the header SHALL open the same **session sheet**: a summary of the session on top (agent badge, title, profile, folder, state) with a close button, the session's actions as a grid of icon buttons with a short label under each, the session details (see "Session details"), and "Close session" set apart at the bottom in the danger color. The grid SHALL hold "View terminal", "Run command…" when the computer accepts shell commands, "Change model…" when the session's profile has a provider, "Subagents (N)" / "Subagents (N · M running)" when the session has subagents, the keyboard shortcuts toggle, the hands-free toggle when the app can speak, "Prompt templates…", "Schedule a prompt…" when the computer keeps schedules, "Find in conversation", "Conversation history", "Review changes", the follow-output toggle and the live status toggle when the computer can follow, in that order. Each cell SHALL be a button whose accessible label is the full action ("Hide keyboard shortcuts", "Stop following output"); a toggle's cell SHALL be highlighted while it is on, and the Subagents cell SHALL show an accent dot while any subagent runs. Choosing a cell SHALL close the sheet and run the action. "Change model…" SHALL open the model picker and send `/model <id>` to the session as a prompt delivered now. "Prompt templates…" SHALL open the templates picker, whose pick is appended to the prompt draft. "Find in conversation" SHALL open the find bar (see "Find in conversation"). In a read-only session, "View terminal", "Change model…", the shortcuts toggle, hands-free, "Prompt templates…", "Schedule a prompt…" and "Close session" MUST be disabled and the sheet MUST say why; "Find in conversation", "Conversation history", "Review changes", the follow toggle and "Subagents" stay enabled. The More options button SHALL show an accent dot while any subagent runs. On tablets the sheet SHALL be centered and at most 560 pt wide. Icons come from the app's icon set and colors from the theme. All labels MUST be translated.

#### Scenario: Open the terminal
- **WHEN** the user picks "Terminal" in the sheet of a controllable session
- **THEN** the sheet closes and the raw terminal screen of the session opens

#### Scenario: Same sheet from the title and from More options
- **WHEN** the user taps the session title, closes the sheet and taps the More options button
- **THEN** both open the same sheet, with the summary, the action grid, the details and "Close session"

#### Scenario: Change the model
- **WHEN** the user picks "Model" in a controllable OpenRouter session and chooses `anthropic/claude-opus-5.5`
- **THEN** the session receives `/model anthropic/claude-opus-5.5`

#### Scenario: Insert a template
- **WHEN** the user picks "Templates" in a controllable session and chooses a template
- **THEN** the template's filled text is appended to the composer and nothing is sent

#### Scenario: Find from the sheet
- **WHEN** the user picks "Find" in the sheet of a read-only session
- **THEN** the sheet closes and the find bar opens above the conversation

#### Scenario: Read-only session
- **WHEN** the user opens the sheet of a session without a tmux pane
- **THEN** "Terminal", the key bar toggle, "Templates" and "Close session" are disabled, the follow toggle is enabled, and the sheet explains that the session is read-only

#### Scenario: Toggle following
- **WHEN** following is on and the user picks "Follow" (announced "Stop following output")
- **THEN** following turns off, and the next time the sheet opens the cell is no longer highlighted and is announced "Follow output"
