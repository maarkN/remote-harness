## Why

On iOS a long press on a session opens a custom sheet with the destructive Close at the top, links and commands open an action sheet that is not anchored on iPad, the permission mode is picked in a sheet with a ○/● list, the session header uses Android's vertical ⋮ and its title stops at 200 pt (#651, part of the HIG review #640). HIG `context-menus.md`: menus appear with touch and hold and with a secondary click on a trackpad, destructive items at the end; `pop-up-buttons.md`: a pop-up button for a flat list of mutually exclusive options.

## What Changes

- iOS session rows get the native context menu (touch and hold, trackpad secondary click) with the session's actions; Close session and Clean up worktree come last and are marked destructive. The swipe's More and Android's long press keep the action sheet, now in the same order.
- On iOS the permission mode pill and Codex's permission chip become pop-up buttons with the system menu and a checkmark on the current option; Auto still asks first. Android keeps its picker.
- The command long-press menu (shell code blocks, Bash tool calls) points at the pressed command on iPad.
- The session header's More uses the horizontal ellipsis on iOS; the title grows with the bar (the session screen's width, not the window's) up to 520 pt.
- Out of scope: links. They are nested text inside a paragraph, with no view of their own to host a context menu or anchor a popover (anchoring to a view that does not exist crashes on iPad), so they keep the system action sheet. A context menu with a preview (`Link.Preview`) is left for later.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `app-session-list`: "Swipe actions and action sheet" — iOS context menu on long press, destructive items last.
- `app-conversation`: new requirement "Native menus in the session screen".

## Impact

- App only: `features/sessions` (`actions.ts` order, `SessionListItem`, new `SessionContextMenu` built on Expo Router's `Link.Menu`), `ui/PopupMenu` (`@expo/ui` SwiftUI `Menu` + inline `Picker`, already installed), `features/mode/ModeSelector`, `features/commands/command-menu` (`pressAnchor`), `Markdown` and `ToolCallCard`, the session screen header and `header-title.ts`.
- No native dependency added (Expo Router and `@expo/ui` are already in the build), no protocol or daemon changes, no new translation keys.
