## Why

With a hardware keyboard, ⌘A (Select All everywhere on the system) approves the oldest pending tool permission of the open session whenever no text field has focus, and ⌘D denies it (#641, part of the HIG review #640). A select-all reflex runs a command on the computer. The HIG (Keyboards › Best practices) asks apps to respect the standard shortcuts and to give their own frequent actions a custom shortcut instead of repurposing a standard one.

## What Changes

- Allow and deny the oldest pending tool permission of the open session move to **⌘⇧Y** (yes) and **⌘⇧N** (no). ⌘A and ⌘D no longer answer anything.
  - Both are outside Apple's standard shortcut table, need two modifiers (not a reflex), read as the terminal's y/n, and reach the app on Android too (Ctrl+Shift).
  - Not ⌘⏎: it already sends now from the composer (on screen whenever the session is) and runs a command in the command sheet. Not ⌥⌘D: it shows the Dock. Not ⌥⌘ at all: Android has no Option+Command combination.
  - Like before, they do nothing while a text field has focus and never answer questions or plans.
- The ⌘/ **Keyboard shortcuts** sheet and the composer's hints row (tablets, while a tool permission waits) show the new keys.
- The answer labels (`shortcuts.answer`, `keys.answer`) stay in en-US, pt-BR and es-ES; the keys live in one table with a test that none of them is a standard system shortcut.
- The tablet prototypes in `docs/design/identity/` show the new keys on Deny and Allow.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `app-shell`: "Hardware keyboard shortcuts" answers with ⌘⇧Y / ⌘⇧N and forbids answering on a standard system shortcut (⌘A, ⌘D).
- `app-conversation`: "Keyboard hints" shows `⌘⇧Y / ⌘⇧N answer` while a tool permission waits.

## Impact

- App: `features/shortcuts/logic.ts` (the answer keys table and the sheet entry), `features/shortcuts/use-session-shortcuts.ts` (registration), `features/conversation/keyboard-hints.ts` (hints row), their tests, the i18n catalogs (labels reviewed in the three languages).
- Docs: the tablet prototypes in `docs/design/identity/`.
- No protocol or daemon changes.
