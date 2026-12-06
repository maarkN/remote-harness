## 1. Session name in inner screens

- [x] 1.1 `titleLines(barHeight, fontScale)` and `navigationBarHeight(os, shortWindow)` in `header-title.ts`, with tests
- [x] 1.2 `SessionScreenTitle` (two lines or one, header role, both names in the label) and `SessionScreenFrame` (measures the width, sets `headerTitle`)
- [x] 1.3 Terminal, Changes and subagent routes use it

## 2. Unknown links

- [x] 2.1 `src/app/+not-found.tsx` redirects to `/`

## 3. Terminal text

- [x] 3.1 `features/terminal/font-size.ts` (`terminalFontSize`, 10–14 px) with tests
- [x] 3.2 `TerminalView`: width from `onLayout`, `fontSize` with full writes, full redraw on a width change; `scrollEnabled`
- [x] 3.3 Page: zoomable viewport, scrolling, applies `fontSize`, `screenReaderMode` through `window.setScreenReader` (on ready and on change), live region hidden; regenerate `xterm-html.generated.ts`

## 4. Verification

- [x] 4.1 Typecheck, tests and Biome for the mobile app
- [x] 4.2 `npx expo export --platform ios` bundles
- [x] 4.3 The PR test plan lists the device passes: two-line titles (portrait, landscape iPhone, largest text), an unknown `remoteharness://` link, the terminal at 10 px with sideways scroll and pinch zoom, refit on rotation, VoiceOver reading the rows
