## Context

The app has one shared `ui/Sheet` (#563) and ~28 sheets that draw the same thing by hand: a transparent `Modal` that slides, a dimmed backdrop (`ui/SheetFrame`, #643), rounded top corners and a manual bottom inset. RN 0.86's `Modal` on iOS supports `presentationStyle="pageSheet" | "formSheet"` and `allowSwipeDismissal`, which hand the presentation to UIKit. Expo Router 57 and react-native-screens 4.26 offer `formSheet` routes with detents and a grabber; react-native-screens also ships an experimental (`gamma`) standalone form sheet.

## Goals / Non-Goals

**Goals:** swipe to dismiss, iPad sizing, one sheet at a time, fields above the keyboard, Reduce Motion, with one component every sheet uses.

**Non-Goals:** resizable sheets (detents), Cancel/Done in a top bar and discard confirmation (#650), menus instead of action sheets (#651).

## Decisions

**System sheet through RN `Modal`, not routes.** Sheets are opened from many places with local state and callbacks (`onPick`, `onChoose`, a session id, the composer's text). Turning each into an Expo Router `formSheet` route would mean serializable params plus a store to carry results back, for ~28 sheets. `Modal` with `presentationStyle="formSheet"` (or `pageSheet` for long content) gives the same native behaviors that the HIG asks for: swipe to dismiss (`allowSwipeDismissal`), page/form sizes on iPad and the system animation, which follows Reduce Motion. The experimental react-native-screens sheet was not used because its API is not stable.

**No detents, so no grabber.** RN's `Modal` cannot set sheet detents, so every sheet has one height (full on iPhone, the system size on iPad). The HIG puts the grabber on resizable sheets, so none is shown. Short sheets look taller on iPhone than a medium detent would; most of them (session actions, links, filters) become menus in #651 and #652. If detents become needed, the shared `Sheet` is the single place to change.

**One queue for all sheets.** UIKit drops a presentation made from a view controller that is still dismissing another one, so "close this sheet, open that one" (status → session details, session sheet → templates) fails silently with native sheets. `ui/sheet-queue.ts` holds one slot: a sheet presents only when it gets it, and gives it back after `onDismiss` (iOS) or at once (Android). A sheet hidden or unmounted while waiting withdraws. Because iOS does not always report `onDismiss` (after a swipe the controller is already gone; an unmounted modal has no handler left), the slot is also freed 600 ms after the sheet is hidden, longer than the system animation. The queue is pure TypeScript with unit tests; the React glue is `ui/use-sheet-slot.ts`. `StatusBar`'s own wait for `onDismiss` goes away.

**Keyboard.** In a sheet, `KeyboardAvoidingView` compares its frame (relative to its parent) with the keyboard's screen position, so on iPhone the sheet measures where it starts in the window and passes it as `keyboardVerticalOffset` (the same technique as the conversation and New session, `keyboardOffset`, now in `core/platform`). The scroll view also uses `automaticallyAdjustKeyboardInsets`, which works in window coordinates and scrolls the focused field into view. iPad moves form sheets above the keyboard itself, so the avoiding view is off there.

**New session pickers as a nested stack.** `app/(main)/new` becomes a stack inside the modal: the form, then `recent`, `browse`, `templates` and `model` pushed on top with the native back button and swipe. The form stays mounted under them, so its state survives; a picker hands its result back through a small store (`features/lifecycle/new-session-picks.ts`) that the form reads when it is focused again. The picker components are split into content (`RecentFoldersList`, `DirectoryBrowser`, `TemplatesPicker`, `ModelPicker`); the templates and model pickers keep a sheet for the session screen, the folder ones are only screens now.

**Templates inside the schedule editor.** The editor's sheet swaps its content for the templates picker with a back button in the sheet header; the form stays mounted (hidden) so nothing typed is lost.

**Android.** Keeps the bottom sheet (users expect it there) with the same API; `animationType` becomes `fade` when Reduce Motion (`useReducedMotion`) is on.

## Risks / Trade-offs

- [The 600 ms fallback frees the slot while a slow dismissal still runs] → the next sheet would not show; 600 ms is about twice the system animation, and the normal path (`onDismiss`) does not wait for it.
- [A sheet asked for while another is open now appears after it closes, instead of on top] → only keyboard shortcuts and chained actions can do that; ⌘/ is ignored while a sheet is up.
- [Full-height sheets for short content on iPhone] → accepted (see detents); the action-list sheets move to menus in #651/#652.
- Device checks (swipe, iPad sizes, keyboard) are listed in the PR test plan; they were not run on hardware.
