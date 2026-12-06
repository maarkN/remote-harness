## Why

Twenty-three hand-made sheets wrap their content in the backdrop that closes them (a pressable backdrop with the sheet as a pressable inside it). A pressable is one accessibility element that groups its children, so with VoiceOver the whole sheet reads as a single element and a double tap closes it: theme choice, permission mode, session actions (the alternative to swipe), filters, the computer switcher, queue editing, prompt history and more are out of reach (#643, part of the HIG review #640). The shared `Sheet` already does it right: the backdrop is a sibling hidden from VoiceOver and the sheet is modal.

## What Changes

- Every hand-made sheet gets the shared sheet's structure: the backdrop that closes it on tap is a sibling behind the sheet, hidden from screen readers, and the sheet is modal for VoiceOver, so each row, switch, field and button inside it is its own element.
- The VoiceOver escape gesture (two-finger scrub) closes a sheet the same way a tap outside does; a sheet that must stay open while it works (closing a session) ignores it, as it ignores the tap outside.
- A unit test scans the app's sources and fails when a pressable with content is used as a sheet backdrop, so the pattern cannot come back.
- Out of scope: native sheets with a grabber and swipe to dismiss (#649) and Esc on every sheet (#654); the visual layout of each sheet does not change.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `app-shell`: new requirement "Sheets reachable with a screen reader".

## Impact

- App only: a new `ui/SheetFrame` (backdrop + modal container) used by `ui/Sheet` and by the 23 hand-made sheets in `features/settings` (Appearance, Machine name, Profiles, App icon, Devices ×2, Notifications, Computers), `features/sessions` (actions, filters, computer switcher, close session), `features/mode` (×2), `features/shortcuts`, `features/subagents`, `features/session-status`, `features/providers`, `features/lifecycle` (×2), `features/queue` and `features/conversation` (prompt history, links).
- New test `ui/sheet-backdrop.test.ts`.
- No protocol, daemon or translation changes.
