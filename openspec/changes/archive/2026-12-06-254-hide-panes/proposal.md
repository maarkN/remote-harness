## Why

On iPad from 1100 pt the session list (340 pt) and the inspector (320 pt) are pinned with no way to close them, leaving about 520 pt for the conversation in an 1180 pt window; from 700 pt in landscape the list cannot be collapsed either; in portrait the list button is a ☰ (#653, part of the HIG review #640). HIG `sidebars.md`: "Consider letting people hide the sidebar"; `toolbars.md`: controls that show or hide a sidebar sit at the far leading edge.

## What Changes

- A sidebar button (panel icon) at the leading edge of the list and the conversation at every regular width: it slides the list in portrait (as ☰ did) and hides or shows the list's column otherwise.
- The inspector button shows on two and three columns: it opens or closes the side sheet on two, and hides or shows the third column on three. The inline inspector gets a hide button too.
- Hidden columns give their width to the conversation, keep their state (the list stays mounted, out of the layout and away from VoiceOver and the arrow keys) and are remembered on the device.
- ⌃⌘S toggles the list, ⌥⌘I the inspector (iOS; no Option key on Android), listed in the ⌘/ sheet. ⌘T reveals a hidden inspector on its Terminal tab.
- Labels in en-US, pt-BR and es-ES.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `app-shell`: "Tablet layout" — the sidebar and inspector toggles, persistence and shortcuts.

## Impact

- App only: `core/layout/panes.ts` (pure, tested) and `panes-store.ts` (SecureStore, restored at start), `app/(main)/_layout.tsx`, `ui/MasterDetailLayout.tsx`, `features/inspector` (store toggle/reveal, pane close button), the session header, `features/shortcuts` (⌘T, sheet rows), i18n catalogs.
- No protocol or daemon changes.
