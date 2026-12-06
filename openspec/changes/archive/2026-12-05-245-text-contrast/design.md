## Context

See proposal.md for the problem. Colors live in `core/theme/palettes.ts` and are read through `useTheme()`; `palettes.test.ts` already computes WCAG ratios but only asks 3:1 for secondary text and skips `textDim`. The `*Soft` tokens are their base color with an alpha (`#RRGGBBAA`), so what people see is the fill composited over what is under it: session cards and sheets (`surface`) or the screen (`background`, e.g. swipe actions and banners). The `Text` component takes any `ColorName`.

## Goals / Non-Goals

**Goals:**
- Every text color at 4.5:1 where it is drawn, enforced by tests and the type system.
- Keep each theme's identity: same hues, only lightness moves, fills (`accent`) untouched.

**Non-Goals:**
- Bold Text / Increase Contrast variants (#646), the amber-only-for-attention rework (#667), the type scale (#645), ANSI terminal colors.

## Decisions

- **Values.** Start from the issue's proposals and nudge HSL lightness in 0.25% steps until every check passes. The issue's values pass on plain surfaces but miss on some composited soft fills (Light `warning` 4.28 on `warningSoft` over `background`, Dracula `danger` 4.30), hence: Light `warning #7C5D0A` / `success #336E2E` / `info #245FBB`, Latte `warning #815211` / `success #2A691C` / `info #0A4ED6`, Dracula `danger #FF8282`. Dracula's purple as text (`accentText`) reads 4.25 on `accentSoft` over `background`, so it becomes `#C19AF9` while the `#BD93F9` fill stays. `*Soft`, `diffAdd` and `diffRemove` keep their alpha on the new base.
- **Where soft fills are checked.** Over `background` and `surface`, where they are drawn. `surfaceRaised` only appears as a hover/pressed state or a secondary button; requiring it would push Dracula's and Mocha's reds to washed-out pinks (`#FFA3A3`).
- **Dark `textMuted #989592`** rather than a border-only selection: the iPad selection keeps its fill (an iOS convention), and secondary text gets more legible everywhere. `CLAUDE.md` documents the new value.
- **Guard by type.** `TEXT_COLORS` (the seven text colors plus `accentInk`) becomes `TextColorName`; `Text`'s `color`, `Badge`/`Button`/swipe foregrounds and the color maps feeding text use it, so `textDim` as text fails the typecheck. Placeholders and inline `color:` styles are strings, so a small source scan (like the hex-literal test) forbids `textDim` in `placeholderTextColor` and in `color:` style values. Icons keep `colors.textDim`.
- **`core/theme/contrast.ts`.** Pure functions shared by the palette test and the app: `parseHex`, `luminance`, `contrast`, `composite(top, bottom)` and `readableOn(color, backgrounds, min)`. `readableOn` returns the color unchanged when it already passes; otherwise it moves HSL lightness away from the backgrounds (darker when their mean luminance is above the black/white crossover, lighter below) until every background passes, stopping at black or white. It returns `undefined` for a non-hex color so the caller falls back to a theme color.
- **Profile names.** `readableTextColor(color, colors, bold)` in `contrast.ts` calls `readableOn` with `textBackgrounds(colors)` (the theme's `background`, `surface`, `surfaceRaised` and selected-row composite), at 3:1 for bold and 4.5:1 otherwise, with a small cache per color and palette. It is a plain function rather than a hook because four of the six callers draw profiles inside a `map`. `ProfileTag`, the Profiles card (list and sheet), the muted-profiles sheet, the mute controls and the new-session profile picker use it, falling back to a theme text color. A dot with the name in `textMuted` was the alternative; it loses the at-a-glance color coding the session list relies on.

## Risks / Trade-offs

- [Light themes look a bit darker in their status colors] → Same hues; the Light/Latte badges were the least legible part of the app.
- [Profile colors drawn as text differ from the color the user configured] → Only where the configured color would be unreadable; dots and borders keep the exact color.
- [A future text color added only to `ColorName`] → `TEXT_COLORS` drives both the type and the palette test, so a new text token is checked once it is listed there.
