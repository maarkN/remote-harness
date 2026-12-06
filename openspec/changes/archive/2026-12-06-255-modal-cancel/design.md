## Decisions

**Editors tell their sheet.** The sheet draws the bar, the form owns the state (what is valid, what changed, how to save). `useSheetActions` lets a form inside a `Sheet` register its Cancel / confirm action and whether it is dirty; the sheet keeps the latest callbacks in a registry and redraws the bar only when its label, enabled state, progress or dirty flag change. Outside a sheet (the templates screen of New session) the hook does nothing and the form keeps its own buttons. A sheet whose fields are its own children (the queued prompt) passes the same `actions` as a prop.

**Several forms in one sheet.** The schedule editor shows its templates page in the same sheet, where a template can be created. `ui/sheet-actions-registry.ts` (pure, tested) lets the latest form to show actions own the bar and gives it back when that form leaves; the schedule form registers nothing while its templates page is open.

**Guarded closing.** Every way out of a sheet (close button, Esc, Android back, backdrop, swipe) goes through one guard that asks when the active editor is dirty. On iOS a dirty sheet turns off `allowSwipeDismissal`: the system bounces it and reports the attempt (`onRequestClose`), which asks. Route modals use `usePreventRemove` (Expo Router's React Navigation), which also covers the swipe of a native modal, `router.back()` from Cancel and the Esc shortcut. Start / Save set the busy state first, so the navigation that follows them is not asked about.

**Confirmation.** iOS uses the system action sheet (Discard Changes destructive, Keep Editing as cancel), Android an alert with the same choices.

**Pairing has no confirm button.** Scanning a code pairs by itself and typing a code has its own button next to the field; only Cancel moves to the bar, and only after the first pairing.

## Risks / Trade-offs

- [`usePreventRemove` on the nested `new` stack must also stop the swipe of the parent modal] → the prevention propagates to parent navigators in React Navigation 7; listed in the PR checks.
- Not run on a simulator or device (the simulator on the development Mac did not respond).
