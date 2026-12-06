## 1. Sheet

- [x] 1.1 `ui/sheet-actions-registry.ts` with tests; `ui/sheet-actions.ts` (`useSheetActions`, context); `ui/confirm-discard.ts`; `ui/BarButton.tsx`
- [x] 1.2 `Sheet`: Cancel · title · confirm bar when an editor registers (or `actions` prop); close button, Esc, back, backdrop and swipe ask when dirty; no swipe dismissal while dirty on iOS

## 2. Editors

- [x] 2.1 Template editor and schedule editor register their actions (none on the schedule's templates page); Delete stays in the form; inline buttons outside a sheet
- [x] 2.2 Queued prompt editor passes `actions` to its sheet

## 3. Modals

- [x] 3.1 New session: Cancel / Start in the bar, `usePreventRemove` while something is typed and not starting
- [x] 3.2 Name this device: Skip / Save in the bar, asks when the name changed; Pair: Cancel after the first pairing; setup guide: Done
- [x] 3.3 Strings in en-US, pt-BR and es-ES

## 4. Verification

- [x] 4.1 `pnpm turbo run typecheck test` (without the Go relay), Biome with `--error-on-warnings`, `npx expo export --platform ios`, React Compiler report
- [x] 4.2 PR test plan lists the device checks (swipe with text in New session and editors, Esc, Android back, Cancel on clean forms)
