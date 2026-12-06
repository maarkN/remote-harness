## Why

On a hardware keyboard, ⌘F focuses the session list search even with a conversation on screen (on iPhone it even leaves the conversation), find in conversation only opens from the session sheet and ⌘G / ⇧⌘G do nothing. Esc in the find bar, the permission mode picker and the image viewer goes back a screen and takes the overlay with it. And the app's `UIKeyCommand`s have no title, so they show neither in the iPadOS hold-⌘ list nor in the menu bar (#654, part of the HIG review #640). HIG `keyboards.md` › Standard keyboard shortcuts: "Command-F | Open a Find window", "Command-G | Find the next occurrence", "Esc | Cancel the current action or process"; `the-menu-bar.md` › iPadOS: the menu bar helps people "discover keyboard shortcuts".

## What Changes

- ⌘F with a conversation on screen opens its find bar (or focuses the field of an open one); with none it focuses the session search as before. ⌘K and ⌥⌘F always go to the session search.
- ⌘G / ⇧⌘G move to the older / newer match while the find bar is open (⌘G = Return in its field).
- Esc closes the find bar (also from its focused field), the permission mode picker and the image viewer without leaving the screen. Sheets already do since #649.
- The key-command patch carries a title per command (`title` and `discoverabilityTitle`), taken from one table of translated titles, so the system lists the shortcuts in the hold-⌘ overlay (and the iPadOS menu bar); a command with no live handler drops its title. Titles follow the app language.
- Keyboard shortcuts sheet: ⌘F, ⌘K ⌥⌘F and ⌘G ⇧⌘G rows; strings in en-US, pt-BR and es-ES.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `app-shell`: "Hardware keyboard shortcuts" (⌘F in the conversation, ⌘G / ⇧⌘G, Esc on the find bar and overlays, titles in the system list).

## Impact

- App: `features/shortcuts` (logic, session shortcuts, sheet rows, title table), `core/keyboard/key-commands.ts` (titles in the native registration), `features/search/components/FindBar.tsx`, `features/mode/ModeSelector.tsx`, `features/images/ImageViewer.tsx`, `app/(main)/_layout.tsx`; i18n catalogs.
- `patches/react-native-key-command@1.0.18.patch` (iOS): native code changes, so the titles reach phones with the next store build; the rest ships over the air and works on builds without the titles.
- No protocol or daemon changes.
