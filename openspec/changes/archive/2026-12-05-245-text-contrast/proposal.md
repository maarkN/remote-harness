## Why

Much of the app's text is under the HIG's 4.5:1 minimum for text up to 17 pt (#644, part of the HIG review #640). `textDim` colors 61 labels and 27 placeholders at 2.1–3.6:1; the status colors of the light themes (which the `system` theme picks in light mode) fall to 2.1–4.4:1, worse on their `*Soft` badges; `accentText` and `textMuted` miss in Light/Latte, Dracula's `danger` misses on `surfaceRaised`, and dark `textMuted` misses on the selected row. Profile names are painted in the profile's own color, and 5 of the setup's 6 default colors are under 3:1 in Light (all 6 in Latte). The palette test only asks 3:1 and skips `textDim`, so none of this fails today.

## What Changes

- **Palettes.** Same hues, adjusted lightness so every text color reaches 4.5:1: Light `warning #7C5D0A`, `success #336E2E`, `info #245FBB`, `danger #B33528`, `accentText #925B09`; Latte `warning #815211`, `success #2A691C`, `info #0A4ED6`, `danger #B50D31`, `accentText #A33E00`, `textMuted #616377`; Dracula `danger #FF8282`, `accentText #C19AF9` (the `#BD93F9` fill stays); Dark `textMuted #989592`. The `*Soft` fills and diff tints follow their new base colors with the same alpha.
- **`textDim` is decorative.** It colors icons, chevrons and separators only, at 3:1 or more (Dark `#6C6762`, Light `#8F8C86`, Dracula `#7180AD`, Mocha `#767B91`, Latte `#80859A`). All text and placeholders that used it move to `textMuted`; the text component no longer accepts non-text tokens.
- **Profile colors as text** are adjusted in lightness, keeping their hue, until they reach 4.5:1 (3:1 for bold text) over the theme's surfaces; the profile's color itself is unchanged.
- **Palette test** checks every text color at 4.5:1 on `background`, `surface` and `surfaceRaised`, `text`/`textMuted` on the selected row, each status color and `accentText` on its `*Soft` fill composited over `background` and `surface`, `accentInk` on `accent`, and `textDim` at 3:1.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `app-shell`: "Theme palettes" — new Light/Latte `accentText` values, 4.5:1 for every text color (with the composited fills), `textDim` decorative at 3:1, readable profile colors.

## Impact

- App only: `core/theme/palettes.ts`, a new pure `core/theme/contrast.ts` (WCAG contrast, compositing, `readableOn`) with tests, `palettes.test.ts`, `ui/Text.tsx` (text-token type) and the components passing colors to it, `ui/ProfileTag.tsx` and the five other places that paint a profile name, and every `textDim` text or placeholder (about 40 files).
- `CLAUDE.md` (dark theme's secondary color).
- No protocol or daemon changes; profile colors from the daemon are untouched.
