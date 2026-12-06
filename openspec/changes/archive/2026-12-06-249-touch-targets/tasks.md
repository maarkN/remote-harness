## 1. Shared components

- [x] 1.1 `Button` gains `tall` (compact label and padding, 44 pt minimum height)
- [x] 1.2 `Chip`: `minHeight: 36`, centered label, no own margin; every chip container uses an 8 pt gap

## 2. Small controls

- [x] 2.1 Permission mode pill (Claude and Codex): `minHeight: 28`, centered, `hitSlop` 8
- [x] 2.2 Computer line: the switcher and the running/waiting counters 28 pt tall, 12 pt apart, horizontal `hitSlop` that does not overlap
- [x] 2.3 Remove-photo button 24 pt with `hitSlop` 8; the strip's top padding keeps its touch area inside the scroll view

## 3. Decisions and header

- [x] 3.1 Permission card, waiting strip, plan card, question card and handover card: answer buttons `tall`, 12 pt apart (row and stacked)
- [x] 3.2 Session navigation bar actions 12 pt apart; the title's maximum width follows the bar width and the number of actions (`headerTitleMaxWidth`, tests)

## 4. Verification

- [x] 4.1 A source test pins the sizes (`Button` tall/compact heights, `Chip` min height, pill min height and slop, decision gaps)
- [x] 4.2 `pnpm turbo run typecheck test` (without the Go relay), Biome with `--error-on-warnings` and `npx expo export --platform ios` are green
- [x] 4.3 iOS simulator (Release, offline demo): sizes and gaps measured from the accessibility frames in the session list and a session
- [x] 4.4 The PR test plan lists a device check of the touch areas (mode pill, counters, remove photo, permission buttons, chips, header actions)
