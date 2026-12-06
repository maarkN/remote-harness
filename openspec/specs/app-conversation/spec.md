# app-conversation Specification

## Purpose
Shows a session's conversation in real time and allows sending prompts and control keys.

## Requirements

### Requirement: Entry rendering
The screen SHALL show user messages, assistant text in markdown, collapsed thinking, collapsible tool calls with a one-line summary, and results; tool errors MUST appear in red. The assistant's leading dot SHALL take the session agent's color (Claude Code's until the protocol carries the agent); user messages keep the accent `>`. Markdown tables SHALL size each column from its content (between a minimum and a maximum width, longer cells wrapping inside their column) so a short table fits the screen; content that is still wider than the screen (a long table, a code block) SHALL scroll sideways and show that it does, with a fade at the right edge while more lies beyond it and the scroll indicator flashed when it first overflows.

#### Scenario: Tool call
- **WHEN** a `tool_use` entry for `Bash` arrives with `command` "pnpm test"
- **THEN** a collapsed "Bash(pnpm test)" line appears that expands to show the result

#### Scenario: Short table on a small phone
- **WHEN** an assistant message has the table `| Screen | Before | After |` with two short rows, on an iPhone SE
- **THEN** all three columns are visible without scrolling

#### Scenario: Wide table
- **WHEN** a table's columns together are wider than the screen
- **THEN** it scrolls sideways, a fade at its right edge shows there is more, and the fade goes away once scrolled to the end

#### Scenario: Unknown entry
- **WHEN** an `unknown` entry arrives
- **THEN** a subtle block appears with the raw JSON collapsed

#### Scenario: Agent color
- **WHEN** an assistant message of a Claude Code session is shown
- **THEN** its leading dot is in the Claude Code color while the user prompt marker stays in the accent

### Requirement: Diffs
`Edit`, `MultiEdit` and `Write` tool calls SHALL show a diff with removed lines in red and added lines in green.

#### Scenario: File edit
- **WHEN** Claude edits a file
- **THEN** the tool call shows the path and the diff

### Requirement: Scrolling and history
The screen SHALL follow the end of the conversation while following is on, the user is at the end and is not scrolling the list (dragging or flinging); otherwise new content MUST NOT move the visible position. Following SHALL be on by default and switched from the session options menu; the choice MUST be remembered on the device across app restarts and apply to every conversation, subagents included. When a new entry arrives at the end and the list does not follow it, a "new messages" button SHALL appear; tapping it scrolls to the end. Loading earlier pages when scrolling to the top MUST NOT move the visible position and MUST NOT show the "new messages" button. Opening a conversation SHALL show its end, whatever the toggle says. When the list's height changes (keyboard, rotation) while the user is at the end, the end SHALL stay in view.

#### Scenario: Reading history
- **WHEN** the user has scrolled up and a new entry arrives
- **THEN** the position does not change and the "new messages" button appears

#### Scenario: Growing read-only session
- **WHEN** a read-only session keeps receiving entries and the user scrolls up to read
- **THEN** the list is not pulled back to the end, and tapping "new messages" brings it back

#### Scenario: Following off
- **WHEN** following is off, the user is at the end and a new entry arrives
- **THEN** the position does not change and the "new messages" button appears

#### Scenario: Remembered choice
- **WHEN** the user chooses "Stop following output" and restarts the app
- **THEN** following is still off in every session

#### Scenario: Earlier pages
- **WHEN** the user scrolls to the top and an earlier page loads
- **THEN** the messages that were visible stay in place and no "new messages" button appears

#### Scenario: Flick up while streaming
- **WHEN** following is on, entries keep arriving and the user flicks the list up from the end
- **THEN** the fling is not interrupted and the list stays where it stops

#### Scenario: Open with following off
- **WHEN** following is off and the user opens a conversation
- **THEN** the conversation opens at its end

#### Scenario: Keyboard opens at the end
- **WHEN** the user is at the end and focuses the prompt field
- **THEN** the last message stays visible above the keyboard

### Requirement: Prompt sending
The prompt field SHALL send `session.input` with `mode: auto` and clear the field after the `ack`, whether the prompt was sent or queued; on error, it MUST keep the text and show the message. In a read-only session the field MUST be disabled and its placeholder say so (`Read-only session`). Otherwise the placeholder SHALL name the agent when it is known (`Message Claude Code…`) and say `Message the agent…` when it is not. The placeholder MUST stay on one line whatever the language and width, ending in an ellipsis when it does not fit, so the empty field never grows. While the message would be queued (the session is `running` or `waiting`, a permission is pending or prompts are already queued), the composer SHALL show the hint `Hold: send now · ⌘⏎` and label the send button as queueing; a long press on Send, and ⌘⏎ on a hardware keyboard, SHALL send with `mode: now`. The session's queued prompts SHALL be shown in a dashed `QUEUED · N` card above the composer, numbered in order, each with its text, a photo count when it has attachments, the delivery error when one failed, and Edit, Remove and Send now actions; the card SHALL offer `Send all now`. Remove MUST NOT be adjacent to Send now: a full row SHALL separate them, with Remove at the row's top-right corner and Edit and Send now at the row's bottom-right (Send now last, styled as the primary action), so a mis-tap cannot turn a tap on Send now into Remove. Each action MUST keep a hit area of at least 44×44pt. Remove SHALL take effect at once and show "Message removed" with **Undo** in the transient status; Undo SHALL send `queue.restore` with the prompt and its former place, and with a daemon that answers `unknown_type` queue it again at the end with `session.input` `mode: queue`. The card mirrors `session.queue` and disappears when the queue is empty.

#### Scenario: Successful send
- **WHEN** the user sends "continue" to an idle session
- **THEN** the field is cleared and the prompt appears in the conversation once written to the transcript

#### Scenario: Queued while busy
- **WHEN** the user taps Send while the session is running
- **THEN** the field is cleared, the card shows `QUEUED · 1` with the message, and nothing is pasted until the turn ends

#### Scenario: Send now
- **WHEN** the user long-presses Send (or presses ⌘⏎) while the session is running
- **THEN** the prompt is pasted immediately, mid-turn

#### Scenario: Placeholder
- **WHEN** a Claude Code session is open and the field is empty
- **THEN** it reads "Message Claude Code…" on one line

#### Scenario: Placeholder on a narrow phone
- **WHEN** the composer is shown in pt-BR on a 320 pt wide screen
- **THEN** the placeholder stays on one line, cut with an ellipsis if needed, and the empty field keeps its one-line height

#### Scenario: Failed delivery shown
- **WHEN** the daemon could not deliver the first queued prompt
- **THEN** its row shows the error and Send now retries it

#### Scenario: Remove kept away from Send now
- **WHEN** a queued row is shown, with or without a two-line message or a delivery error
- **THEN** Remove sits alone in the row's top-right corner and Send now sits in the row's bottom-right, so the two buttons share no edge

#### Scenario: Undo a removed prompt
- **WHEN** the user taps Remove on the second of three queued prompts and then Undo
- **THEN** the prompt is back second in the card, with its photos

### Requirement: Controls
The screen SHALL offer Esc (interrupt) and Ctrl+C (with confirmation), plus a key bar (arrows, Enter, Tab, 1-3). The key bar SHALL be hidden by default and shown or hidden from the session options menu; the choice MUST be remembered on the device across app restarts.

While the prompt field is focused (on Android, also with the keyboard up), a toolbar SHALL be attached to the top of the keyboard with a "special keys" button and a "hide keyboard" button. While the special keys are collapsed, a composer with suggestions SHALL show `@` and `/` buttons in the toolbar: `@` inserts `@` at the cursor (after a space when the previous character is not whitespace) and opens the file suggestions; `/` is available only while the field is empty and inserts `/`, opening the command suggestions. Inserting MUST NOT blur the prompt field. The special keys button SHALL expand the same keys as the key bar (Ctrl+C still asks for confirmation) in the toolbar and collapse them again; the expanded state MUST be remembered on the device across app restarts and SHALL be collapsed by default. Sending a key from the toolbar MUST NOT blur the prompt field. When only a hardware keyboard's shortcut bar is up, the toolbar SHALL keep the special keys and omit the hide keyboard button. While the toolbar's keys are expanded, the key bar under the conversation MUST be hidden. All labels MUST be translated.

#### Scenario: Interrupt
- **WHEN** the key bar is shown and the user taps Esc
- **THEN** the app sends `session.key` `Escape`

#### Scenario: Default hidden
- **WHEN** the user opens a session for the first time on a device
- **THEN** the key bar is not shown

#### Scenario: Remembered choice
- **WHEN** the user chooses "Show keyboard shortcuts" and restarts the app
- **THEN** the key bar is shown in every session

#### Scenario: Hide the keyboard
- **WHEN** the prompt field is focused and the user taps "hide keyboard" in the toolbar
- **THEN** the keyboard closes and the toolbar disappears

#### Scenario: Key without leaving the field
- **WHEN** the toolbar's keys are expanded and the user taps ↑
- **THEN** the app sends `session.key` `Up` and the keyboard stays open

#### Scenario: Remembered expansion
- **WHEN** the user expands the toolbar's keys and restarts the app
- **THEN** the keys are expanded the next time the prompt field is focused

#### Scenario: Hardware keyboard
- **WHEN** a hardware keyboard is attached to an iPad and the prompt field is focused
- **THEN** the toolbar shows the special keys without the hide keyboard button

#### Scenario: No duplicate keys
- **WHEN** the key bar is shown and the user focuses the prompt field with the toolbar's keys expanded
- **THEN** the key bar under the conversation is hidden until the keyboard closes

#### Scenario: Insert a file mention
- **WHEN** the field holds "read" with the cursor at the end and the user taps `@` in the toolbar
- **THEN** the field holds "read @", the cursor is after `@` and the file suggestions open

#### Scenario: Command button
- **WHEN** the field is empty and the user taps `/` in the toolbar
- **THEN** the field holds "/" and the command suggestions open; once the field has text, `/` is disabled

#### Scenario: Read-only session
- **WHEN** the session has no live pane
- **THEN** the prompt field cannot be focused and no toolbar is shown

### Requirement: Photo attachments
The composer SHALL offer an attach button that lets the user take a photo or pick up to 4 from the library. Each image is resized to at most 1568 px on its longest side and re-encoded as JPEG before upload, and shown as a removable chip above the input. Send MUST be enabled when there is text or at least one attachment. On Send the app uploads each image with `attachment.upload` and then sends `session.input` with the ids; on failure the text and chips are kept and a localized error is shown (`too_large`, `unsupported_media`, expired attachment, daemon without support).

#### Scenario: Photo without text
- **WHEN** the user picks one photo and taps Send with an empty field
- **THEN** the app uploads it, sends `session.input` with its id and clears the chip

#### Scenario: Remove before sending
- **WHEN** the user taps the remove button on a chip
- **THEN** that image is not sent

#### Scenario: Old daemon
- **WHEN** the daemon answers `attachment.upload` with `unknown_type`
- **THEN** the app shows a message asking to update the daemon and keeps the prompt

### Requirement: Composer action buttons
The composer SHALL show the attach and mic buttons, and no Send button, while the prompt has no text and no photos. With text, both MUST be replaced by Send. With photos and no text, it SHALL show the attach button and Send. While a voice recording is active or being transcribed, the mic MUST stay visible; while sending, Send MUST stay visible. A composer without attach or mic buttons always shows Send. The swap SHALL be animated subtly and without animation when the system requests reduced motion. Every button MUST have a touch target of at least 44 pt and a localized accessibility label.

#### Scenario: Empty field
- **WHEN** the prompt is empty
- **THEN** the composer shows the attach and mic buttons and no Send button

#### Scenario: Typing
- **WHEN** the user types "hi"
- **THEN** the attach and mic buttons are replaced by Send

#### Scenario: Photos only
- **WHEN** the user attached a photo and typed nothing
- **THEN** the composer shows the attach button and Send

#### Scenario: Recording
- **WHEN** a voice recording is in progress
- **THEN** the mic (stop) button stays visible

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

### Requirement: Prompt history
"Conversation history" SHALL list the session's prompts from the loaded transcript, newest first, and offer to load earlier pages until the start of the transcript. Tapping a prompt MUST close the list and scroll the conversation to that prompt.

#### Scenario: Jump to an earlier prompt
- **WHEN** the user opens the history and taps a prompt sent earlier
- **THEN** the list closes and the conversation scrolls to that prompt

#### Scenario: Load earlier
- **WHEN** the transcript has older pages and the user taps "Load earlier"
- **THEN** older prompts are added to the end of the list

### Requirement: Tool call details
An expanded tool call SHALL show its details in three tabs: **Output** (the diff for `Edit`, `MultiEdit` and `Write`, then the tool result, or a running indicator while there is none), **Input** (the tool input as labeled fields formatted per tool, with the top-level keys as fallback for unknown tools) and **JSON** (the raw tool name, input and result). A result with no matching tool call MUST show only Output and JSON. The app MUST remember the last tab chosen per tool type, with every MCP tool counted as one type, across app restarts; a tool type never chosen MUST open on Output. Output that is prose (subagent results, fetched pages, web searches, MCP and other tool results) SHALL wrap to the card's width; output whose columns matter (shell commands, searches, file contents, file lists, patches) and the JSON tab SHALL keep their lines and scroll sideways, showing that they do as the conversation's wide content does. Outputs and JSON longer than 4,000 characters MUST be cut with a "Show more" control that reveals the full text. Texts in the tabs MUST be selectable. Tab names and field labels SHALL be translated (pt-BR, en-US, es-ES).

#### Scenario: Bash call
- **WHEN** the user expands a `Bash` call with `command` "pnpm test" that has finished
- **THEN** the Output tab is selected and shows the command output, and the Input tab shows a "Command" field with "pnpm test"

#### Scenario: Prose output wraps
- **WHEN** the user expands a finished `Task` or `WebFetch` call whose result has lines longer than the card
- **THEN** the Output tab wraps them to the card's width, with no sideways scroll

#### Scenario: Command output keeps its columns
- **WHEN** the user expands a `Bash` or `Grep` call whose output has lines longer than the card
- **THEN** the lines are kept whole, scroll sideways, and a fade at the right edge shows there is more

#### Scenario: Read range
- **WHEN** the user opens the Input tab of a `Read` call with `offset` 10 and `limit` 50
- **THEN** it shows the file path and the lines "10–59"

#### Scenario: Remembered tab
- **WHEN** the user picks the JSON tab on a `Grep` call and later expands another `Grep` call, even after restarting the app
- **THEN** the JSON tab opens, while a `Bash` call still opens on Output

#### Scenario: Long output
- **WHEN** a result has more than 4,000 characters
- **THEN** the Output tab shows the first 4,000 and a "Show more" control, and tapping it shows the whole result

#### Scenario: Unknown tool
- **WHEN** the user opens the Input tab of a tool the app does not know
- **THEN** each top-level input key is listed with its value, objects as compact JSON

### Requirement: Session details
The session sheet (see "Session options menu"), opened by tapping the session title in the header, the folder in the row below it or the More options button, SHALL show a "Session details" section after the actions. The title MUST be exposed as a button with a localized accessibility label. The section SHALL list the full folder path, the git branch and worktree root when the folder is in git, the profile name, alias and config dir, the state, the permission mode, whether the session is controllable or read-only, the tmux pane when there is one, the session id, the command that resumes the session on the computer and the last update. The resume command SHALL be `cd <folder> && <alias> <resume arguments>`: the session's full folder (single-quoted when it has characters a shell would read, a quote inside it escaped), the alias of the session's profile, and the resume arguments of the session's agent from the shared protocol table (`--resume <id>` for Claude Code, Gemini CLI and Qwen Code, `resume <id>` for Codex, `--session <id>` for Kimi CLI), the same ones the daemon runs to resume it. Values MUST wrap instead of being cut and MUST be selectable. The folder, the worktree root, the session id and the resume command SHALL have a Copy action that puts the full value on the clipboard. The sheet MUST scroll when a drag starts anywhere on its content (labels, values, gaps between rows), and the sheet itself MUST NOT capture the touch. The sheet MUST close with its close button, by tapping outside, with Esc and with the Android back button; a tap inside it MUST NOT close it. All texts MUST be translated.

#### Scenario: Long folder
- **WHEN** the user taps the title of a session whose folder is longer than the screen width
- **THEN** the sheet shows the full path wrapped over several lines

#### Scenario: Copy the folder
- **WHEN** the user taps Copy on the folder row
- **THEN** the full path is on the clipboard and the row briefly shows "Copied"

#### Scenario: Resume on the computer
- **WHEN** the user opens the details of a Claude Code session of the profile `work` in `/Users/me/repo/.claude/worktrees/fix-login` with id `abc`
- **THEN** a "Resume on the computer" row reads `cd /Users/me/repo/.claude/worktrees/fix-login && work --resume abc`, and its Copy action puts that command on the clipboard

#### Scenario: Folder with spaces
- **WHEN** the session's folder is `/Users/me/My Projects/app` and its agent is Codex, profile `cdx`
- **THEN** the command reads `cd '/Users/me/My Projects/app' && cdx resume <id>`

#### Scenario: Read-only session
- **WHEN** the session has no tmux pane
- **THEN** the sheet shows the access as read-only and has no pane row

#### Scenario: Android back
- **WHEN** the sheet is open on Android and the user presses back
- **THEN** the sheet closes and the session screen stays open

#### Scenario: Drag from a label
- **WHEN** the rows overflow the sheet and the user drags starting on a row's label, value or the gap between rows
- **THEN** the list scrolls

#### Scenario: Tap inside vs. outside
- **WHEN** the user taps inside the sheet outside any button
- **THEN** the sheet stays open; tapping the dimmed area above it closes it

### Requirement: Images in the conversation
The conversation SHALL show the images of user prompts and tool results as thumbnails of fixed size, below the prompt text and in the tool call (collapsed and in the Output tab). Image data MUST be fetched only when a thumbnail is about to be shown, with at most two fetches at a time, the newest first, fetches dropped when their thumbnail goes away before they start, and a size-capped cache, and a placeholder MUST keep the thumbnail's size while loading so the list does not move. Tapping a thumbnail SHALL open a full-screen viewer with pinch zoom, pan and double tap, closed with a close button, a single tap while not zoomed or the Android back button. The viewer SHALL be a gallery of the message's images: a horizontal swipe while not zoomed (a zoomed image keeps panning), a tap on a thumbnail or the Previous / Next buttons (reachable by VoiceOver / TalkBack) move to the previous or next image, the "N of M" counter follows, zoom resets on the change, a swipe MUST never close the app (in development and release builds alike, on iOS and Android), and a thumbnail strip at the bottom shows the message's images with the current one highlighted, hidden when the message has one image; its thumbnails come from the same cache and fetch queue as the conversation's. The viewer SHALL decode the image at its own resolution, capped at about 16 megapixels, and fit it to the screen, so zoom shows the image's pixels up to its source resolution instead of magnified screen pixels. An image that fails to load SHALL show a localized message and retry when tapped; while the daemon is disconnected it SHALL wait and load once the connection is back. An image over the size limit SHALL show a localized message with its size. All texts and accessibility labels MUST be translated.

#### Scenario: Screenshot in a tool result
- **WHEN** a tool result with an image is shown in the conversation
- **THEN** its thumbnail appears in the tool call and loads when it scrolls into view

#### Scenario: Full screen
- **WHEN** the user taps a thumbnail
- **THEN** the image opens full screen and can be zoomed with a pinch

#### Scenario: Swipe to the next image
- **WHEN** a message has five images, the viewer shows the second at 1× and the user swipes left
- **THEN** the third image shows, the counter reads "3 of 5" and the third thumbnail is highlighted; a swipe while zoomed pans instead

#### Scenario: Swipe in a release build
- **WHEN** a message has three images and, in a release build at 1×, the user swipes left twice, then right three times, then makes a short swipe
- **THEN** the viewer shows the second and the third image, then the second and the first, stays on the first at the last swipe to the right, snaps back after the short swipe, and the app keeps running throughout

#### Scenario: Single image
- **WHEN** the viewer opens the only image of a message
- **THEN** no thumbnail strip is shown and a swipe changes nothing

#### Scenario: Sharp zoom
- **WHEN** the user zooms a 4000 × 3000 screenshot to 3× on a 390-point-wide phone with a 3× screen
- **THEN** every screen pixel shows a distinct image pixel, and a 40-megapixel image is decoded at the cap instead of in full

#### Scenario: Too large
- **WHEN** an image ref is larger than the limit
- **THEN** the thumbnail shows that the image is too large to preview, without fetching it

#### Scenario: Android back
- **WHEN** the viewer is open on Android and the user presses back
- **THEN** the viewer closes and the conversation stays open

### Requirement: Status bar
The session screen SHALL show a second context line under the first with, when known: the model as an outlined chip (with the effort level after a dot, `sonnet-5.5 · high`), the provider as a dashed chip (`via OpenRouter`, from the session's profile), the git branch (`⎇`), and then the context window usage and the profile's 5-hour and weekly usage limits. Items without data MUST be hidden (never shown as `0%`), a limit whose reset time has passed MUST be hidden, and the whole line MUST be hidden when nothing is known. Percentages SHALL use secondary text below 70%, Claude orange from 70% and red from 90%. Tapping the line SHALL open a sheet with the details (tokens used and window size, reset times in the device's locale). The sheet SHALL end with a **Session details** row, on phones and tablets alike, that closes it and opens the "Session details" sheet of the same session in one tap. All texts MUST be translated.

#### Scenario: Full data
- **WHEN** the session reports Opus 5.5, effort high, context 62%, the folder is on branch `feat/rate-limit` and the profile reports 41% (5 h) and 73% (week)
- **THEN** the line shows the chip `Opus 5.5 · high`, `⎇ feat/rate-limit`, the context percentage and both limits

#### Scenario: OpenRouter session
- **WHEN** the session belongs to a profile whose provider is OpenRouter
- **THEN** the line shows the dashed chip `via OpenRouter` after the model chip

#### Scenario: No data
- **WHEN** the session has no status and its folder is not in git
- **THEN** no second context line is shown

#### Scenario: Near the limit
- **WHEN** the weekly limit reaches 92%
- **THEN** its percentage is shown in red

#### Scenario: Details
- **WHEN** the user taps the line
- **THEN** a sheet shows `124k / 200k` tokens and when each limit resets

#### Scenario: From status to details
- **WHEN** the status sheet is open and the user taps **Session details**
- **THEN** the status sheet closes and the Session details sheet opens with the folder, branch, profile, mode and session ID of the same session

### Requirement: Context line
Under the header, the session screen SHALL show a first context line with the agent badge, the profile tag (name in the profile color), the folder (truncating; opens the session details), the state pill and the permission mode chip. The header itself SHALL show, after the title, the notifications bell, a terminal button (disabled in read-only sessions) and the More options button, on iOS and on Android alike (the tablet layout adds its inspector button); on iOS they are native bar items with the shared background turned off, elsewhere they fill the header's classic right slot.

#### Scenario: Live session
- **WHEN** a controllable Claude Code session in `~/projects/acme-api` is open
- **THEN** the context line shows the Claude Code badge, the profile tag, `~/projects/acme-api`, the state pill and the mode chip, and the header's terminal button opens the raw terminal

#### Scenario: Read-only session
- **WHEN** the session has no tmux pane
- **THEN** the terminal button is disabled and the mode chip is dimmed

#### Scenario: Android header
- **WHEN** a session is open on an Android phone
- **THEN** the header shows the bell, the terminal button and the More options button on the right, as on iOS

### Requirement: Keyboard hints
A hardware keyboard is in use while the composer is focused and the keyboard on screen is shorter than a software one, on any iOS device and on Android tablets. While it is, Return in the composer SHALL send the prompt (queued while the session is busy) instead of inserting a newline, Shift+Return SHALL insert a newline at the cursor (iOS and iPadOS), and ⌘⏎ keeps sending now. The composer SHALL show a hints row under the field: on tablets `⏎ queue`, `⌘⏎ send now`, `⇧⏎ new line` (iOS and iPadOS), `⌘1–9 session`, `⌘K search`, `⌘T terminal`, `⌘. esc`, `⌘⇧M mode`, `⌘/ shortcuts` and, while a tool permission waits in the session, `⌘⇧Y / ⌘⇧N answer`; on phones the short row `⏎ queue`, `⇧⏎ new line` (iOS), `⌘⏎ send now`, `⌘/ shortcuts`.

With a software keyboard no hints row is shown and Return inserts a newline, unless the device's **Return key sends** setting (off by default) is on: then the software keyboard's return key is labeled Send and sends the prompt the same way. All labels MUST be translated.

#### Scenario: Hardware keyboard on iPad
- **WHEN** the composer is focused on an iPad with a hardware keyboard and the session is working
- **THEN** the hints row is visible, ends with `⌘/ shortcuts`, and pressing Return queues the typed prompt

#### Scenario: Hardware keyboard on iPhone
- **WHEN** the composer is focused on an iPhone with a hardware keyboard and the session is idle
- **THEN** the short hints row is visible and pressing Return sends the typed prompt

#### Scenario: New line from the hardware keyboard
- **WHEN** Return sends and the user types "a", presses Shift+Return and types "b"
- **THEN** the field holds "a", a newline and "b", and nothing was sent

#### Scenario: Software keyboard
- **WHEN** the software keyboard is up and "Return key sends" is off
- **THEN** no hints row is shown and Return inserts a newline

#### Scenario: Return key sends
- **WHEN** "Return key sends" is on and the user taps the software keyboard's Send key with text typed
- **THEN** the prompt is sent (or queued while the session is busy)

#### Scenario: Pending permission
- **WHEN** a tool permission is pending while the tablet hints row is visible
- **THEN** the row also shows `⌘⇧Y / ⌘⇧N answer`

### Requirement: Links in the conversation
The conversation SHALL render markdown links and bare URLs (`http://`, `https://`, `mailto:`) as links in every kind of entry: assistant messages (including inline code and code blocks), user messages, thinking, system lines and the expanded tool call output, JSON and input fields. A tap on a link whose target uses `https`, `http` or `mailto` MUST open it with the system handler. A link with any other target (another scheme, or a file path used as a markdown link target) MUST NOT be opened: a tap opens the link menu instead. A long press on any link SHALL open a menu with "Open" (only for `https`, `http`, `mailto`), "Copy link" and "Share"; copying MUST give a brief confirmation. File paths such as `src/foo.ts:12` MUST NOT be detected as links, and trailing punctuation or an unmatched closing parenthesis after a bare URL MUST NOT be part of it. Text that contains no link stays selectable.

#### Scenario: Open a markdown link
- **WHEN** an assistant message contains `[the PR](https://github.com/o/r/pull/1)` and the user taps "the PR"
- **THEN** the system opens `https://github.com/o/r/pull/1`

#### Scenario: Bare URL in tool output
- **WHEN** an expanded `Bash` result contains `Deployed to https://app.example.dev.` and the user taps the URL
- **THEN** `https://app.example.dev` opens, without the final period

#### Scenario: Copy with a long press
- **WHEN** the user long-presses a link and picks "Copy link"
- **THEN** the URL is in the clipboard and the app confirms the copy

#### Scenario: Unsafe scheme
- **WHEN** an assistant message links to `file:///etc/hosts` and the user taps it
- **THEN** nothing is opened and the menu offers only "Copy link" and "Share"

#### Scenario: File path
- **WHEN** a message shows `src/foo.ts:12`
- **THEN** it is not rendered as a link

### Requirement: Quick copy
The conversation SHALL let the user copy content with one tap, without blocking dialogs and without sending anything to the daemon. User and assistant messages MUST have a copy button that copies the whole message (the markdown source for assistant messages). Fenced code blocks MUST show a header with the language (when given) and a Copy button that copies the code. Inline code MUST copy on tap or long press, unless it contains a link; a text block containing inline code MUST copy its whole text on a long press outside the code. An expanded tool call MUST offer a Copy button on the Output tab (the raw result) and the JSON tab (the JSON), and one per Input field (such as the `Bash` command). Every copy MUST be confirmed briefly: the copy icon turns into a check, plus a haptic and an accessibility announcement; copies without an icon also show a short toast on Android. Text without anything tappable stays selectable. Labels SHALL be translated (pt-BR, en-US, es-ES).

#### Scenario: Copy an answer
- **WHEN** the user taps the copy button of an assistant message
- **THEN** its markdown source is in the clipboard and the icon briefly shows a check

#### Scenario: Copy a code block
- **WHEN** an assistant message has a ```` ```bash ```` block with `pnpm check` and the user taps Copy in its header
- **THEN** `pnpm check` is in the clipboard and the header shows "bash"

#### Scenario: Copy inline code
- **WHEN** the user taps `` `pnpm check` `` inside an assistant paragraph
- **THEN** `pnpm check` is in the clipboard and the app confirms the copy

#### Scenario: Copy a Bash command
- **WHEN** the user opens the Input tab of a `Bash` call and taps the copy button of the Command field
- **THEN** the command is in the clipboard

#### Scenario: Copy a tool output
- **WHEN** the user expands a finished tool call on the Output tab and taps Copy
- **THEN** the full raw result is in the clipboard, even when the tab shows it cut with "Show more"

### Requirement: Notifications and tagged entries
The conversation SHALL render a `task_notification` system entry as a compact card with an icon and color by status (completed, failed, stopped or killed, other), the translated status and the summary; when the entry has a note, a tap MUST expand it. A `bash_input` entry SHALL render as `! <command>`, and its `bash_output` as a system line. A `tagged` entry SHALL render as a dimmed, collapsed line naming the tag that expands to the raw text on tap. A `compact_summary` entry SHALL render as a collapsed card labeled as a compaction summary, right after the "Conversation compacted" line; tapping it MUST expand the full text rendered as markdown, scrollable, with the existing copy action, and collapse it again on a second tap. The "Conversation compacted" line (the `compact_boundary` entry) SHALL include the compaction trigger as a qualifier (e.g. "automatically", "manually") when the entry carries one, and SHALL fall back to the plain "Conversation compacted" text when it does not. None of these entries is shown as a user prompt or offered in the prompt history. Labels SHALL be translated (pt-BR, en-US, es-ES).

#### Scenario: Stopped background agent
- **WHEN** a `task_notification` entry arrives with status `stopped`, summary "Background agent didn't finish" and a note
- **THEN** the conversation shows a card with the stopped icon, "stopped" and the summary, and tapping it shows the note

#### Scenario: Unknown tag
- **WHEN** a `tagged` entry with tag `new-thing` arrives
- **THEN** a dimmed "new-thing" line appears that shows the raw text when tapped

#### Scenario: Compaction summary card
- **WHEN** a `compact_summary` entry arrives right after a `compact_boundary` entry
- **THEN** a collapsed "Conversation compacted" line appears followed by a collapsed summary card, and tapping the card renders its text as markdown with a copy action

#### Scenario: Compaction trigger known
- **WHEN** a `compact_boundary` entry arrives with `trigger: "auto"`
- **THEN** the "Conversation compacted" line names it as automatic

#### Scenario: Compaction trigger unknown
- **WHEN** a `compact_boundary` entry arrives without a `trigger` field
- **THEN** the line reads the plain "Conversation compacted" text, with no qualifier

### Requirement: Prompt drafts
The composer's text and attached photos SHALL be kept as a draft per session: leaving the session screen, opening another session, backgrounding the app or the OS killing it MUST NOT lose them, and opening the session again SHALL restore them. Drafts MUST be persisted on the device only (secure storage, excluded from backups and device migration), never sent to the daemon nor included in push payloads. A successful send SHALL clear what was sent from the draft; a failed send MUST keep it. Emptying the field and removing the photos SHALL discard the draft. Photos SHALL be persisted as references to their local copies; when a copy cannot be read after a relaunch, the text MUST still be restored and the composer SHALL say the photos could not be restored. Drafts SHALL expire after 7 days, SHALL be removed when their session is absent from the session list and the draft was last edited more than an hour ago, and MUST all be cleared when the machine is forgotten.

#### Scenario: Leave and come back
- **WHEN** the user types "refactor the parser" in a session, goes back to the list and opens the session again
- **THEN** the field contains "refactor the parser"

#### Scenario: App killed in the background
- **WHEN** the user types a prompt, backgrounds the app and the OS kills it, then the user opens the app and the session
- **THEN** the prompt is restored

#### Scenario: Sent
- **WHEN** the draft is sent successfully
- **THEN** the field is empty and the session has no draft

#### Scenario: Send fails
- **WHEN** sending the draft fails
- **THEN** the text and photos stay and remain the session's draft

#### Scenario: Photos gone
- **WHEN** a draft with a photo is restored after a relaunch and the photo's local copy no longer exists
- **THEN** the text is restored and the composer says the photos could not be restored

#### Scenario: Forget the machine
- **WHEN** the user forgets the machine in Settings
- **THEN** every draft is deleted from the device

### Requirement: Composer height
The prompt field SHALL grow with its content from one line (36 pt) up to 140 pt, then scroll. Whenever the field is empty it MUST have the one-line height: after a successful send by any means (Send, long press, ⌘⏎, hardware Return, voice) and after the user deletes all the text. A failed send MUST keep the text and its height.

#### Scenario: Shrinks after sending
- **WHEN** the user sends a five-line message
- **THEN** the empty field returns to the one-line height

#### Scenario: Shrinks when cleared by hand
- **WHEN** the user deletes all the text of a multi-line prompt
- **THEN** the field returns to the one-line height

#### Scenario: Grows up to the maximum
- **WHEN** the user types twenty lines
- **THEN** the field stops growing at 140 pt and scrolls its content

#### Scenario: Failed send
- **WHEN** sending a multi-line message fails
- **THEN** the text and the field's height stay

### Requirement: Codex sessions in the conversation
For a Codex session the mode chip SHALL show the session's permission profile (Read only, Workspace, Full access, a named profile as is, or the approval policy when the profile is unknown, `—` when both are), with Full access in the danger color; its accessibility label names the permission profile and the approval policy. On a controllable session tapping it SHALL open a picker with Read only and Workspace (the current one marked), the session's approval policy, and a note that full access is only available in the terminal; picking one sends `session.setMode` with `read-only` or `workspace` and errors are shown like Claude Code's. On a read-only session the chip is disabled. `exec` tool calls SHALL be labeled `exec(<command>)` with Command and Folder fields; `apply_patch` calls SHALL be labeled with the changed files and show the patch as a diff (added and removed lines colored, file headers as context). The new-session screen SHALL offer the worktree option for Codex profiles like for Claude Code ones. All labels MUST be translated.

#### Scenario: Mode chip
- **WHEN** a Codex session with permission profile `:workspace` and approval policy `on-request` is open
- **THEN** the chip reads "Workspace" and tapping it opens the picker with Workspace marked and "on-request" as the approval policy

#### Scenario: Full access
- **WHEN** a Codex session runs with permission profile `:danger-full-access`
- **THEN** the chip reads "Full access" in the danger color and the picker does not offer it

#### Scenario: Patch
- **WHEN** the conversation has an `apply_patch` call updating `src/app.css`
- **THEN** the card reads `apply_patch(app.css)` and its diff shows the `-` and `+` lines

#### Scenario: Worktree for Codex
- **WHEN** the user picks a Codex profile in New session
- **THEN** the worktree toggle is shown

#### Scenario: No worktree for Codex
- **WHEN** the user picks a Codex profile and a folder that is not a git checkout
- **THEN** the session starts without a worktree, the same as for Claude Code

### Requirement: Composer above the keyboard
On iOS, the conversation SHALL keep the whole composer, its keyboard toolbar included, right above the on-screen keyboard. The suggestions bar and later changes in the keyboard's height count as part of the keyboard. The keyboard offset SHALL be the measured position where the conversation starts in the window, not a fixed guess.

#### Scenario: Suggestions bar on a phone with the Dynamic Island
- **WHEN** the message input is focused on an iPhone whose header is taller than 90 points and the QuickType suggestions bar is shown
- **THEN** the keyboard toolbar is fully visible above the suggestions bar

### Requirement: Autocorrect in the message input
The message input SHALL autocorrect and spell check by default, without automatic capitalization. Corrections MUST be off while the message starts with `/` and while an `@` or `/` autocomplete trigger is under the cursor. The setting "Autocorrect in the message input" (Settings → Keyboard, on by default, per device) SHALL turn corrections off entirely. All texts MUST be translated.

#### Scenario: Accents
- **WHEN** the user types "voce nao" in the message input with a Portuguese keyboard
- **THEN** the keyboard offers or applies "você não"

#### Scenario: Command
- **WHEN** the message is `/compact`
- **THEN** the keyboard does not correct it

#### Scenario: Setting off
- **WHEN** "Autocorrect in the message input" is off
- **THEN** the message input never corrects

### Requirement: Conversation memory
The app SHALL keep in memory, besides the conversations on screen, only the 3 most recently opened conversations (subagents count as conversations). When a conversation is closed it SHALL keep only its last 500 entries, older ones being loaded again when the user scrolls up: from the history cache first, else from the daemon. A conversation on screen MUST NOT be dropped or trimmed. Transcript images SHALL be cached in memory up to about 12 MB. While the computer is not connected the conversation SHALL show a translated offline notice saying that what is shown is the copy saved on the device.

#### Scenario: Back to a recent conversation
- **WHEN** the user closes a conversation with 2,000 loaded entries and opens it again
- **THEN** it shows its last 500 entries at once and loads older ones on scroll

#### Scenario: Many conversations
- **WHEN** the user opens and closes five conversations in turn
- **THEN** only the last three stay in memory, and the first two are read again from the history cache when reopened

#### Scenario: Offline notice
- **WHEN** a conversation is open and the connection to the computer drops
- **THEN** the conversation shows the offline notice and keeps its entries

### Requirement: Workflow runs
A `Workflow` tool call SHALL be shown as a **workflow card** instead of the tool card: a header with the run's name (else "Workflow"), a status badge and a chevron; collapsed, one line with the number of phases, the number of agents and how many run; expanded, the description, the phases in the script's order (each with a state glyph and `done/total` agents; agents in a phase the script did not declare get a row of their own), the run's agents as the same rows as the Subagents sheet (label, state badge, elapsed time, tool count; tapping one opens its conversation) and, once the run ended, its summary and result text. The status SHALL be `starting` until the launch result arrives, `running` after it, and from the run's task notification `done` (`completed`), `failed` (`failed`) or `stopped` (anything else), with the badge tones of the subagent states. The run's agents are the session's subagents whose `workflowRunId` is the run id of the launch result, so the card updates live as `subagent.updated` arrives. The task notification whose `toolUseId` matches a workflow card on screen MUST NOT also be shown as a separate line; one whose card is not loaded SHALL keep showing as today. A `Workflow` call from an older daemon (no `workflow` field) SHALL keep the tool card. All texts MUST be translated (pt-BR, en-US, es-ES).

#### Scenario: Run in progress
- **WHEN** a `Workflow` call named "review-changes" with phases Review and Verify was launched as run `wf_12`, and the session has three subagents with `workflowRunId: "wf_12"`, two in phase Review (one done, one running) and one in Verify (running)
- **THEN** the card reads "review-changes", badge `running`, "2 phases · 3 agents · 2 running"; expanded, Review shows 1/2 and Verify 0/1, and the three agents are listed with their badges

#### Scenario: Run finished
- **WHEN** the task notification for that call arrives with status `completed`, the summary and a result
- **THEN** the card's badge turns `✓ done`, the summary and the result are shown in the card, and no separate task notification line is added

#### Scenario: Open an agent
- **WHEN** the user taps an agent row in the card
- **THEN** that agent's read-only conversation opens, as from the Subagents sheet

#### Scenario: Script by file
- **WHEN** a `Workflow` call only points at a script file and its launch result names the run
- **THEN** the card is titled "Workflow", shows the launch summary as its description and lists the agents' phases as they appear

#### Scenario: Older daemon
- **WHEN** the daemon sends a `Workflow` tool call without a `workflow` field
- **THEN** the conversation shows the ordinary tool card for it

### Requirement: Empty conversation
While a conversation has no entries, its list SHALL say why: the subscription's error when it failed; "loading conversation…" only until the first page of the conversation arrived (from the daemon's reply to the subscription or from the history cache on the device); and, once it arrived empty, an empty state instead of the loading text. The empty state of a conversation with a prompt composer SHALL invite the first prompt ("Type your first prompt to start…"); a read-only conversation (no composer, such as a subagent's) SHALL say "No messages yet". The empty state SHALL go away when the first entry arrives. All texts MUST be translated (pt-BR, en-US, es-ES).

#### Scenario: New session without a prompt
- **WHEN** the user starts a session from the app with no first prompt and the daemon answers the subscription with no entries
- **THEN** the conversation shows "Type your first prompt to start…" instead of "loading conversation…"

#### Scenario: First prompt sent
- **WHEN** the empty state is shown and the first entry of the conversation arrives
- **THEN** the empty state goes away and the entry is shown

#### Scenario: Still loading
- **WHEN** the conversation is open and the daemon has not answered the subscription yet, with nothing cached
- **THEN** it shows "loading conversation…"

#### Scenario: Subscription failed
- **WHEN** the subscription fails
- **THEN** the conversation shows the error, not the loading text or the empty state

#### Scenario: Empty subagent
- **WHEN** a subagent's conversation is open and its first page arrived empty
- **THEN** it shows "No messages yet"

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

### Requirement: Conversation with a screen reader

A tool call SHALL show its state with a distinct icon per state (running, done, failed) in the state's color, and its header SHALL be a button whose label says the tool's summary and its state, with an expanded state. The Thinking block, the compaction summary, tagged entries and unknown entries SHALL be buttons with an expanded state. Each key of the key bar SHALL have a translated name read instead of its glyph (for example "Control-C", "Return", "Up arrow", "Shift-Tab", "Delete"). When Send also offers "Send now" on a long press, "Send now" SHALL be a VoiceOver/TalkBack action of Send. The More options button SHALL say how many subagents are running when its dot shows. The permission mode button SHALL say the current mode. The assistant's bullet, the tool output's "⎿" and the composer's ">" MUST NOT be read aloud. All texts MUST be translated.

#### Scenario: Tool call state
- **WHEN** VoiceOver focuses a Bash call that failed
- **THEN** it reads the command's summary and "failed", and the icon is the failed one, not only a red dot

#### Scenario: Control-C
- **WHEN** VoiceOver focuses the "^C" key
- **THEN** it reads "Control-C, button"

#### Scenario: Send now
- **WHEN** a turn is running, the composer has text and the user picks "Send now" in the Send button's actions rotor
- **THEN** the message is sent at once, as with the long press

#### Scenario: Current mode
- **WHEN** the session is in plan mode and VoiceOver focuses the mode button
- **THEN** it reads "Permission mode: plan"

#### Scenario: Thinking block
- **WHEN** VoiceOver focuses a collapsed Thinking block and double-taps
- **THEN** it reads "collapsed" before and "expanded" after, and the reasoning is shown

### Requirement: Native menus in the session screen

On iOS the permission mode selector SHALL be a pop-up button: tapping the mode pill shows the system menu with the selectable modes and a checkmark on the current one; choosing Auto still asks for confirmation first, and the pill is dimmed and inert while the switch runs or the session is read-only. Codex's permission chip SHALL work the same way with its two presets. Android keeps its picker. The session header's More button SHALL use the horizontal ellipsis on iOS and the vertical one on Android, and it opens the same session sheet as the title. The session title SHALL grow with the width of the session's bar, up to a readable maximum, and stop before the bar's actions. The long-press menu of a command (a shell code block or a Bash tool call) SHALL point at the pressed command on iPad.

#### Scenario: Pick a mode on iOS

- **WHEN** the user taps the mode pill of a controllable Claude Code session on an iPhone
- **THEN** the system menu lists Default, Accept edits, Plan and Auto with a checkmark on the current mode, and picking Plan switches the session

#### Scenario: Auto still asks

- **WHEN** the user picks Auto in the mode menu
- **THEN** the confirmation alert appears, and Cancel leaves the mode unchanged

#### Scenario: No vertical ellipsis on iOS

- **WHEN** a session is open on iOS
- **THEN** the header's More button shows a horizontal ellipsis

#### Scenario: Wider title on iPad

- **WHEN** a session with a long title is open on an iPad in landscape
- **THEN** the title uses the room the bar has instead of stopping at 200 pt

#### Scenario: Command menu on iPad

- **WHEN** the user long-presses a Bash tool call on an iPad
- **THEN** Copy / Run on the computer appear in a popover pointing at that tool call
