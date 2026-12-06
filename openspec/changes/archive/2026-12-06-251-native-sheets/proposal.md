## Why

The app's 29 sheets are hand-drawn `<Modal transparent animationType="slide">` bottom sheets (#649, part of the HIG review #640). On iOS they cannot be swiped away, 27 of them stretch across the whole bottom of an iPad window, three rename/edit sheets leave their autofocused field under the keyboard, sheets open on top of other sheets (templates over the schedule editor, four pickers over New session, ⌘/ over anything), and the slide ignores Reduce Motion. HIG `sheets.md` asks for swipe to dismiss, page/form sheets on iPad and one sheet at a time; `virtual-keyboards.md` asks to keep fields visible over the keyboard.

## What Changes

- Every sheet goes through the shared `ui/Sheet`. On iOS it is the system form sheet (page sheet for long content): swipe down dismisses it, it is centered at the system size on iPad and it uses the system animation. On Android it stays a bottom sheet, capped at 560 pt on tablets, that fades instead of sliding when animations are removed.
- One sheet at a time: a sheet asked for while another one is up or still closing waits until that one is gone. This also lets an action that closes one sheet and opens another (status → session details, session sheet → templates) work on iOS, which drops a presentation made during a dismissal. ⌘/ does nothing while a sheet is up.
- Text fields in sheets stay above the keyboard: the content scrolls the focused field into view and the footer (confirm buttons) rides above the keyboard on iPhone.
- New session's pickers (recent folders, browse, templates, model) become screens pushed inside the New session modal instead of sheets over it; the schedule editor shows the templates picker as a page of its own sheet.
- The sheets keep a single height, so they show no grabber (HIG: a grabber goes on resizable sheets). Detents and Expo Router `formSheet` routes are left out: see design.
- Out of scope: Cancel/Done in the top bar and the discard confirmation (#650), context menus instead of action sheets (#651), the permission mode dropdowns (`ModeSelector`, #651) and the full-screen image viewer, which is not a sheet.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `app-shell`: new requirement "Native sheets".

## Impact

- App only. New `ui/sheet-queue.ts` (pure, tested) and `ui/use-sheet-slot.ts`; `ui/Sheet.tsx` reworked (title, header, footer, `scroll`, `size`, `dismissible`).
- The hand-drawn sheets in `features/settings`, `sessions`, `queue`, `error-reports`, `subagents`, `session-status`, `providers`, `lifecycle`, `schedules`, `templates`, `commands`, `conversation`, `changes`, `permissions` and `shortcuts` move to `Sheet`.
- Routes: `app/(main)/new.tsx` becomes the `app/(main)/new/` stack (form, recent folders, browse, templates, model).
- `keyboardOffset` moves from `features/conversation/autocorrect.ts` to `core/platform/platform.ts` (the sheet uses it).
- One new translation key (`common.back`, the back button of a sheet page); the picker screens reuse existing titles. No protocol or daemon changes.
