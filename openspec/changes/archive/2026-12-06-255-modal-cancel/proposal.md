## Why

New session, Pair, Name this device and the setup guide close only by swiping (no button in the bar), and swiping New session away drops the typed name and first prompt. A tap outside closes the schedule, template and queued-prompt editors without asking, and their Cancel / Save sit at the bottom (#650, part of the HIG review #640). HIG `modality.md`: always give an obvious way to dismiss a modal and confirm before losing data; `sheets.md`: Cancel on the leading edge of the top toolbar, Done on the trailing edge.

## What Changes

- New session: Cancel (leading) and Start (trailing) in the modal's bar; the footer keeps only the "starting…" line.
- Name this device: Skip (leading) and Save (trailing) in the bar. Pairing: Cancel (leading) once a computer is paired; none on the first launch. Setup guide: Done (trailing).
- Editors in sheets (schedule, template, queued prompt): Cancel · title · Save in the sheet's top bar instead of the close button and the bottom buttons; Delete stays in the form.
- Unsaved text is protected: with something typed or changed, Cancel, Skip, a swipe (the system bounces the sheet), Esc, Android back and a tap outside ask Discard Changes / Keep Editing. Modals use Expo Router's `usePreventRemove`; sheets know it from the editor inside (`useSheetActions`).
- New strings (Discard Changes, Keep Editing, the Android alert title, Done) in en-US, pt-BR and es-ES.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `app-shell`: new requirement "Cancel and confirm in modals and editors".

## Impact

- App only: `ui/Sheet.tsx` (editor top bar, guarded closing, `actions` prop), new `ui/sheet-actions.ts`, `ui/sheet-actions-registry.ts` (pure, tested), `ui/confirm-discard.ts`, `ui/BarButton.tsx`; `features/lifecycle/NewSessionScreen.tsx`, `features/pairing` (Pair, Name this device, setup guide), `features/schedules/ScheduleEditorForm.tsx`, `features/templates/TemplateEditorForm.tsx`, `features/queue/components/QueueCard.tsx`; i18n catalogs.
- No protocol or daemon changes.
