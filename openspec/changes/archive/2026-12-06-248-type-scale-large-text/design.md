## Context

`fontSize` in `core/theme/tokens.ts` feeds `Text` (`size` prop) and a few `TextInput` styles. Dynamic Type already scales text (no `allowFontScaling={false}` anywhere), but nothing reads `fontScale`, so layouts never change. The session list and the conversation are FlashList 2 lists, which measure their rows.

## Goals / Non-Goals

**Goals:** the platform's sizes at the default text size; no clipped or overlapping text at the accessibility sizes in the session list, conversation, composer, permission cards and Settings.

**Non-Goals:** the raw terminal (xterm has its own font size and pinch zoom), the home screen widgets and the Live Activity (system surfaces with their own sizes, #662–#666), Bold Text (#646).

## Decisions

### One scale, bumped in place

`xs 12 / sm 13 / md 16 / lg 18 / xl 22 / xxl 28`. Keeping the token names means the 400 call sites move together and keep their hierarchy; `lg` at 18 (not 17) keeps headings visibly above body text in a monospaced font where weight carries less. The navigation title uses `fontSize.md` (iOS: the title and body share 17 pt). Markdown's line height goes from 21 to 24 (1.5 × 16); the hands-free transcript from 24 to 27 (1.5 × 18).

### Large text mode is one boolean, mirrored once

`core/theme/text-scale.ts` (pure): `LARGE_TEXT_SCALE = 1.35`, `CHROME_MAX_FONT_SCALE = 1.5`, `isLargeText(fontScale)` and `lineLimit(lines, large)`. 1.35 is where iOS's accessibility sizes start (AX1 ≈ 1.4; the largest standard size, xxxLarge, is ≈ 1.24 — rounded with margin). `ThemeProvider` reads `useWindowDimensions().fontScale` once and stores `largeText` in the theme store; components read it with `useLargeText()`, a boolean selector, so they re-render only when the mode flips, and only one dimensions listener exists.

Alternative considered: `useWindowDimensions()` in each component — one listener per `Text`, and every text re-renders on rotation.

### Line limits relax in `Text`

`Text` passes `lineLimit(numberOfLines, largeText)` (2× in large text mode) instead of editing the 92 single-line texts one by one. Every one of them sits in a row that grows with its content, so a second line pushes the row down instead of overlapping. Places that need a different layout (the session card's folder line, the permission buttons) branch on `useLargeText()` themselves.

### What stays fixed must not fill the screen

Checked on the iOS simulator at the largest accessibility size (AX5, ≈ 3.1×): two fixed regions grew past the window. The session list's collapsing header (title, computer line, chips, search) and the waiting strip sat above the list and took the whole height, leaving the list no room to scroll — so the header could never collapse. In large text mode the header and the strip become the list's `ListHeaderComponent` and the header stops collapsing (the title row and its mark are drawn in place; the compact bar is not used). In the conversation, the session details (≈ half the screen) and the footer (permission cards, queue, banners) pushed Allow and the composer off screen; in large text mode each is wrapped in a `ScrollView` capped at a share of the window height — 25 % for the details, 40 % for the footer — with `flexGrow: 0`, so it only takes its content's height. With a permission pending, that leaves the conversation about a tenth of the screen at AX5, enough to see that it moves; answering the permission is what matters then. The composer's empty height was a 36 pt constant; `composerHeight` now takes `fontScale` (one line = 16 pt padding + 21.12 pt × scale; the maximum is at least three lines).

### Minimum heights, capped chrome

Fixed `height` around text becomes `minHeight` (session list title row, keyboard toolbar, triggers, keys). `Text` gets a `chrome` prop (`maxFontSizeMultiplier` 1.5 and no 2× line limit) for the special keys, the triggers and the titles drawn in the native navigation bar (the session title, the list title on iPad), which cannot grow taller; at that cap the tallest trigger label (16 × 1.5 pt) fits the 32 pt trigger, so the 40 pt toolbar keeps its height whether the keys are collapsed or expanded. `fixedLines` keeps the line limit without the cap (the composer's one-line placeholder). `Button` lets its label shrink and center so a long label wraps inside the button.

### A new text size draws a new session list

Changing the text size with the app open left recycled session rows with the previous size's layout (state pills drawn at the AX5 size after going back to the default). The session list takes `fontScale` as its `key`, so a new size mounts a fresh list; the scroll position resets, which is acceptable for a rare event. The conversation list re-laid out correctly in the same test and is left alone.

## Risks / Trade-offs

- [Everything is about 15 % bigger at the default size, so fewer sessions fit on one screen] → the issue asks for platform sizes; the compact/expanded density stays available.
- [A 2× line limit on a label that was single-line by design (a chip) makes it taller] → acceptable at accessibility sizes, where truncating hides the content.
- [Not verified on hardware] → the PR test plan keeps a device pass at the largest accessibility size.
