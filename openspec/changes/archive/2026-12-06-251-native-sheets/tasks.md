## 1. Shared sheet

- [x] 1.1 `ui/sheet-queue.ts` (one slot, waiting list, withdraw, release) with unit tests
- [x] 1.2 `ui/use-sheet-slot.ts`: presents when the slot is granted; frees it on `onDismiss` (iOS), at once (Android) or after a 600 ms fallback; withdraws on hide/unmount while waiting
- [x] 1.3 `ui/Sheet.tsx`: iOS form/page sheet (`allowSwipeDismissal`, `onDismiss`, bottom safe area, keyboard avoidance on iPhone, `automaticallyAdjustKeyboardInsets`); Android bottom sheet with `fade` under Reduce Motion; `title`, `header`, `headerLeft`, `footer`, `scroll`, `size`, `dismissible`, `contentStyle`
- [x] 1.4 `keyboardOffset` moved to `core/platform/platform.ts` with its test

## 2. Sheets on the shared component

- [x] 2.1 Settings: Appearance (theme), Machine name, Profiles, App icon, Devices (rename, add), Notifications (muted), Computers (rename); Queue item editor
- [x] 2.2 Sessions: actions, filters, computer switcher, close session; crash prompt; subagents; status (StatusBar no longer waits for `onDismiss`); confirm (changes)
- [x] 2.3 Commands, prompt history, links, always-allow, template editor, keyboard shortcuts
- [x] 2.4 ⌘/ does nothing while a sheet is up (`toggleShortcutsSheet`, tested)

## 3. No sheet over a sheet

- [x] 3.1 Templates, model, recent folders and directory pickers split into content + sheet
- [x] 3.2 `app/(main)/new/` stack: form, `recent`, `browse`, `templates`, `model`; results through `features/lifecycle/new-session-picks.ts` (tested); screen titles reuse the pickers' keys; `common.back` added in en-US, pt-BR, es-ES
- [x] 3.3 Schedule editor shows the templates picker as a page of its sheet, with a back button

## 4. Verification

- [x] 4.1 `pnpm turbo run typecheck test` (without the Go relay), Biome with `--error-on-warnings`, `npx expo export --platform ios` green; the React Compiler report skips no new function
- [x] 4.2 PR test plan lists the device checks: swipe to dismiss, iPad sizes, rename/edit fields over the keyboard, sheet → sheet handoffs, New session pickers
