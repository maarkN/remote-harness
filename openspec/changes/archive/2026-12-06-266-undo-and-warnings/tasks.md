## 1. Restore a queued prompt

- [x] 1.1 Protocol: `queue.restore` (`sessionId`, `item`, `index`) in `ClientMessageSchema`, in the catalog test
- [x] 1.2 Daemon: `QueueService.restore` (place clamped, already-queued ignored, limits, not controllable) and the handler — tests
- [x] 1.3 App: `QueueCard` Remove shows "Message removed · Undo"; Undo sends `queue.restore`, falling back to `session.input` `mode: queue` on `unknown_type`; the demo daemon lists it

## 2. Hidden sessions

- [x] 2.1 `filter.ts`: `hidden` state filter and `countHidden`; `actions.ts`: `unhide` (menu and swipe) — tests
- [x] 2.2 The list: Hidden chip with the count while some session is hidden, rows and menus get `hidden`, Show in list unhides and says so

## 3. Forget the last computer

- [x] 3.1 `ComputersCard` and `MachineCard` warn about this phone's drafts and recent commands when it is the last computer

## 4. Strings and verification

- [x] 4.1 Strings in en-US, pt-BR and es-ES (parity tests green)
- [x] 4.2 `pnpm turbo run typecheck test` (without the Go relay), Biome with `--error-on-warnings`, `npx expo export --platform ios`
