## Why

The empty session list teaches the computer's launchers but offers no New Session, which the app already supports; shake to report is on by default in release builds and competes with iOS's shake to Undo while typing; and Settings → App shows the update channel, the runtime hash and "Performance (this run)" with "JavaScript stalls" to everyone, while the list density sits in Appearance, away from the list (#660, part of the HIG review #640). HIG `writing.md`: "give them a button or link to do so if possible"; `undo-and-redo.md`: "Avoid redefining standard gestures for undo and redo… shake their iPhone."; `settings.md`: "Minimize the number of settings you offer." / "make these options available in the screens they affect".

## What Changes

- The empty list shows a primary **New Session** button; the launcher instructions stay under it as the other way.
- Shake to report is off unless turned on, and a shake while a text field has focus is ignored.
- **Developer mode** (per device, toggled by tapping the version seven times, announced in the transient status): the runtime, the running update with its channel, the channel selector and the performance numbers only show in developer mode, in development builds and while the app follows the development channel (so there is always a way back). The App row's summary leaves the channel out otherwise.
- The list density leaves Settings → Appearance; it stays as the chip next to the sort chip in the list's filters (row and sheet).

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `app-session-list`: "Empty state" (New Session), "List density" (only in the list's filters).
- `error-reports`: "Shake to report" (off by default, ignored while typing).
- `app-shell`: "Settings screen" (developer details and developer mode, Appearance without density, App summary).

## Impact

- App only: `SessionsScreen` (empty state), `error-reports` (`shake-store`, `ShakeToReport`), `settings` (`developer-unlock.ts` with tests, `developer-store.ts`, `AppUpdatesCard`, `SettingsSections`, `SettingsScreen`, `sections.ts`, `AppearanceCard`), the root layout (restore), i18n catalogs (en-US, pt-BR, es-ES).
- Phones that never touched the shake setting stop offering the report on shake; Settings keeps "Report a problem".
