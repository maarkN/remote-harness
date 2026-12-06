## Context

The installed Expo Router (57) ships `Link.Menu` / `Link.MenuAction`: a `UIContextMenuInteraction` on the link's trigger view, with SF Symbols, destructive items and subtitles, iOS only. `@expo/ui` (57, already installed for the widgets and the Live Activity) ships SwiftUI `Menu`, `Picker`, `ContextMenu` and `RNHostView` to host React Native views inside them.

## Decisions

**Session rows: `Link.Menu`, not `@expo/ui` `ContextMenu`.** The row is already a navigation target and stays a plain React Native view: `Link` with `asChild` and `Link.Trigger` adds the native interaction around it without moving the row into a SwiftUI host, so its layout, the swipe (`SwipeableRow`) and FlashList recycling are untouched. Touch and hold and a trackpad secondary click come with the interaction. The link never navigates by itself: its press handler is handed to the row, which ignores it and keeps `openSession` (stay / replace / push). No `Link.Preview`: a preview would render the session's screen and navigate through Expo Router's own path. On iOS the row no longer gets `onLongPress` (it would open the sheet under the menu); Android keeps it.

**Destructive last, everywhere.** `sessionActions` now ends with Close / Clean up worktree, so the iOS menu and the sheet (swipe More, Android) list the same items in the same order.

**Mode pop-up: SwiftUI `Menu` + inline `Picker`.** A pop-up button is a menu of mutually exclusive options with a checkmark; `Picker` inside `Menu` gives that natively. The trigger is the existing pill drawn as a plain view inside `RNHostView` (a `Pressable` there would fight SwiftUI for the tap). Selection stays controlled by the session's mode, so cancelling the Auto confirmation leaves the checkmark where it was. Hints and the Codex notes do not fit menu items; Codex's approval policy heads its menu.

**Commands anchored, links not.** `ActionSheetIOS` takes an `anchor` (a view tag) and points its iPad popover at it, but React Native presents it with that view as `sourceView` and crashes on iPad when the tag has no view. Commands are long-pressed on a `Pressable` (a real view), so `pressAnchor` uses `event.currentTarget`. A link is a nested `Text` inside a paragraph, which has no view of its own, so links keep the unanchored action sheet (centered on iPad, no arrow) until the paragraph can be passed down as the anchor.

**Title width.** `headerTitleMaxWidth` gets the session screen's own width (measured with `onLayout`), which beside the sidebar and the inspector is narrower than the window, and its cap goes from 200 to 520 pt.

## Risks / Trade-offs

- [`Link` with `asChild` passes link props (`href`, `role`, `onPress`) to the row] → `SessionRow` ignores props it does not declare; its own `Pressable` keeps the button role and the tap.
- [A SwiftUI host per mode pill] → one per session screen, sized by `matchContents`.
- Not run on a simulator or device yet (the simulator on the development Mac did not respond); the PR lists the checks.
