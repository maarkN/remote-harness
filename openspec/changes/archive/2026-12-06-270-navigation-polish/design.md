## Context

The terminal, changes and subagent routes set a plain `title` (`nav.terminal`, `nav.changes`, the subagent's label). react-native-screens 4.26 has no navigation bar subtitle, so a second line means a custom `headerTitle`. The native bar neither sizes nor clips a custom title: the conversation screen already measures its own width and passes `headerTitleMaxWidth` to its title (`features/conversation/header-title.ts`). Titles in the bar are `chrome` text: they grow to 150 % and must never be clipped (requirement "Capped text in bars and keys").

There is no `src/app/+not-found.tsx`, so Expo Router renders its default `Unmatched` screen.

The xterm page (`scripts/build-xterm-html.mts` → `xterm-html.generated.ts`) picks `clamp(6, 14, width / (cols × 0.6))` px from `window.innerWidth`, only on a full frame (pane resize), with `overflow: hidden`, `user-scalable=no` and the WebView's `scrollEnabled={false}`. xterm 6 has `screenReaderMode`, which adds a DOM tree of the rows and an `aria-live="assertive"` region that collects every printed character (up to 20 lines, then "too much output", cleared only by a key press or blur, which never happen in a read-only mirror).

## Goals / Non-Goals

**Goals:**
- Two-line titles that stay inside the bar at every text size and window shape.
- A safe landing for unknown links.
- Terminal text never under 10 px, enlargeable to 400 %, refitted on width changes, and readable with VoiceOver.

**Non-Goals:**
- A native subtitle (no API in react-native-screens yet).
- Typing into the terminal from VoiceOver (the key bar already covers input).
- Remembering the zoom level across launches.

## Decisions

**When two lines fit.** JetBrains Mono's line height is 1.32 em (hhea 1020/−300 per 1000), so the 16 pt title over the 12 pt session line takes (16 + 12) × 1.32 ≈ 37 pt at 100 %. The bar is 44 pt on iOS, 32 pt in a short window (an iPhone in landscape, the window class `compact` by height from #668) and 56 dp on Android. `titleLines(barHeight, fontScale)` in `header-title.ts` returns 2 when 37 × min(fontScale, 1.5) fits the bar, else 1: two lines up to about 119 % on an iPhone in portrait and iPad, always on Android, never on an iPhone in landscape. One line is "Terminal · fix login" as chrome text (150 % cap, one line, cut at the end). Both forms keep the existing 150 % ceiling, so the bar never clips them. The alternative of capping both lines at about 115 % would shrink the title for large-text users exactly where they need it most.

**One component, measured like the conversation title.** `SessionScreenTitle` (conversation feature, next to `header-title.ts`) reads the session's title from the store and renders the lines with `accessibilityRole="header"` and a label with both names. `SessionScreenFrame` wraps a route's screen in a `View` whose `onLayout` gives the bar width, and sets `headerTitle` with `headerTitleMaxWidth(width, 0)` (no actions on these screens). `title` stays the screen's name for the system (back menu, window title).

**`+not-found` redirects.** `src/app/+not-found.tsx` returns `<Redirect href="/" />`; the `(main)` layout already sends an unpaired app to `/pair`. No notice: a stale link is rare and the list is a sensible place to land.

**The app decides the terminal font.** `features/terminal/font-size.ts` exports `terminalFontSize(width, cols)` (bounds 10–14 px, cell width 0.6 em, page padding 4 px, rounded down to 0.1 px), tested with Vitest. `TerminalView` reads its width from `onLayout`, sends `fontSize` with every full write, and on a width change draws the last frame again in full. The page only applies it. The build script imports the padding constant, so the page and the formula cannot drift.

**Scroll and zoom in the WebView.** The page drops `overflow: hidden`; the viewport becomes `initial-scale=1, minimum-scale=0.25, maximum-scale=4, user-scalable=yes`, and the WebView gets `scrollEnabled`. WebKit never zooms out past the content's width, so pinching out stops at the whole pane. The font is fitted against the layout width the WebView reports, not `window.innerWidth`, which follows the pinch on iOS.

**Screen reader rows, no live feed.** `TerminalView` passes `useScreenReader()` to the page through `window.setScreenReader`, once the page reports it is ready and on every change (the hook resolves asynchronously, so a value injected before load could be stale), which sets `term.options.screenReaderMode`. The page's CSS hides xterm's `.live-region`: a TUI redraws with cursor moves, so its characters read as noise, and the region goes quiet for good after 20 lines anyway. The rows stay in the accessibility tree for VoiceOver to read.

## Risks / Trade-offs

- [Bar heights are constants] iOS may change them (Liquid Glass). → The rule is conservative (32 pt for a short window); a taller bar only means one line where two would fit.
- [Horizontal scroll on narrow screens] A 200-column pane needs sideways panning at 10 px. → Pinching out still shows the whole pane, as before.
- [Live region off] Screen reader users are not told about new output as it arrives. → They read the rows on demand; the conversation (the main view) announces the agent's messages.
