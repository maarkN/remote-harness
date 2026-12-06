## Why

Three actions lose things without a way back or a warning: Remove in the prompt queue drops the message at once and its text is gone; a hidden session only comes back through the 5-second Undo, with no way to list hidden sessions afterwards; and forgetting the last computer also deletes this phone's drafts and recent commands while the alert only mentions the keys (#659, part of the HIG review #640). HIG `alerts.md`: "Avoid displaying alerts for common, undoable actions"; `feedback.md`: "Warn people when they initiate a task that can cause data loss that's unexpected and irreversible."

## What Changes

- **Queue removal with Undo**: Remove still takes effect at once, then shows "Message removed · Undo" in the transient status. A new client message, `queue.restore`, puts the removed prompt back at its former place (id, attachments and delivery error kept). A daemon without it answers `unknown_type`, and the app queues the prompt again at the end with `session.input` `mode: queue`.
- **Hidden filter**: while some session is hidden, the filter chips (header row and filters sheet) offer **Hidden (N)**, listing only the hidden sessions; there each one offers **Show in list** (menu, action sheet, swipe and screen reader action), which unhides it and says "Back in the list".
- **Forgetting the last computer** says, in the confirmation, that the drafts and recent commands on this phone are deleted too (Settings → Computers and Settings → Computer).

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `protocol`: "Message catalog" (`queue.restore`).
- `session-input`: "Message queue" (`queue.restore`).
- `app-conversation`: "Prompt sending" (Remove then Undo).
- `app-session-list`: "Pinned and hidden sessions" (the Hidden filter, Show in list).
- `app-computers`: "Computers settings" (the last computer's warning).

## Impact

- Protocol: `queue.restore` in `ClientMessageSchema` (catalog test).
- Daemon: `QueueService.restore` and its handler (tests).
- App: `QueueCard`, the demo daemon, `filter.ts` (`hidden` state, `countHidden`), `actions.ts` (`unhide`), the list's chips, rows, context menu and action sheet, `ComputersCard` / `MachineCard`; i18n catalogs (en-US, pt-BR, es-ES).
- Older daemons keep working: Undo then appends instead of restoring in place.
