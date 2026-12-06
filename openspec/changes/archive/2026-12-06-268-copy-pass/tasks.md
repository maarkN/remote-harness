## 1. Capitalization (en-US)

- [x] 1.1 Find the keys used as buttons, menu items, titles and headings from their call sites (labels, titles, alert and action sheet buttons, ternaries); title case for them, sentence case kept for labels, switch titles, hints and question titles
- [x] 1.2 Notice titles, channel and sort chips, and the daemon's notification titles in title case

## 2. Errors

- [x] 2.1 Per-action failure titles (resume, notifications, live status, model, mode, queue, schedule); `sessionActions.failed` removed
- [x] 2.2 `errorMessage`: a non-protocol error reads `errors.unexpected` instead of its raw message (test)
- [x] 2.3 "Too old" screens say to update Remote Harness on the computer, with the command

## 3. Jargon and computer

- [x] 3.1 No "daemon", "tmux" or "pane" in user-facing strings outside commands; "your computer" in the three languages
- [x] 3.2 `MachineCard` becomes the connection card; rename and forget only in the Computers list (unused strings removed)
- [x] 3.3 Bodies that say the effect: pairing confirmation, device name, close session

## 4. Verification

- [x] 4.1 Tests that check exact strings updated; parity tests green
- [x] 4.2 `pnpm turbo run typecheck test` (without the Go relay), Biome with `--error-on-warnings`, `npx expo export --platform ios`
