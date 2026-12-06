## Why

The Apple HIG review (#640, sub-issue #669) found three gaps in navigation and reading. Terminal, Changes and a subagent's transcript show a generic title, so after ⌘↑/⌘↓ (or coming back to the app) nothing on screen says which session it is (HIG toolbars: "Provide a useful title for each window"). An invalid deep link lands on Expo Router's default "Unmatched Route" screen. The terminal mirror shrinks its font to 6 px to fit wide panes, with no way to enlarge it and no screen reader support (HIG accessibility: "give people the option to enlarge text by at least 200 percent").

## What Changes

- The screens inside a session (Terminal, Changes, a subagent's transcript) show the session's name under the screen's name in the navigation bar; where two lines do not fit the bar (an iPhone in landscape, the largest text sizes) the bar shows one line, the screen's name and then the session's.
- A link to a route that does not exist opens the session list instead of the default unmatched-route screen.
- The terminal mirror never draws text under 10 px: a pane too wide for that scrolls sideways, and pinching zooms the mirror in up to 4× (or out to the whole width). The font is fitted again when the mirror's width changes (rotation, Split View, resizing the inspector).
- While a screen reader runs, the mirror exposes its rows as text the screen reader can read row by row, without announcing every redraw.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `app-shell`: new requirements for the session name on screens inside a session and for unknown links.
- `raw-terminal`: new requirement for readable terminal text (font floor, scrolling, zoom, screen reader rows).

## Impact

- `apps/mobile/src/app`: `+not-found.tsx`; the terminal, changes and subagent routes get the two-line title.
- `apps/mobile/src/features/conversation`: the title line rule in `header-title.ts` and a `SessionScreenTitle` component.
- `apps/mobile/src/features/terminal`: `font-size.ts` (pure, tested), `TerminalView` sends the font size and the screen reader state; `scripts/build-xterm-html.mts` and the generated page (zoomable viewport, scrolling, `screenReaderMode`).
- No protocol, daemon or new UI strings.
