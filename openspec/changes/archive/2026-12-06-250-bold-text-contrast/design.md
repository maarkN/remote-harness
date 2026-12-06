## Context

`Text` set `fontFamily: fonts[weight]` from a static table, and 22 components named `fonts.regular` (text fields) or `fonts.bold` in their `makeStyles` factories; the markdown renderer and the navigation bar title did the same. `makeStyles` caches one `StyleSheet` per `Theme` object, and `selectTheme` returned one of five module constants.

## Decisions

### Fonts live in the theme

`Theme` becomes `Palette & { fonts, highContrast, boldText }`; the five palettes keep their definitions as `Palette`. With the fonts in the theme, every `makeStyles` factory (`theme.fonts.regular`) and `Text` (`useTheme().fonts`) follows Bold Text with no new hook in each component, and `makeStyles` rebuilds the styles when the theme object changes. The issue suggested a `useBoldText()` hook read by `Text` and text inputs; it would have left the styles built in `makeStyles` (most text fields) on the old weight.

`boldFonts` maps each style one weight up — 400 → 500, 500 → 700, 700 → 800, italic 400 → 500 — so bold text stays distinct from medium. The app loads JetBrains Mono ExtraBold and Medium Italic (about 115 KB each) up front with the other faces; loading them on demand would flash the regular weight when the setting turns on.

### One theme object per combination

`themeVariant(palette, highContrast, boldText)` builds each of the 20 combinations once and caches it, so `useTheme()` subscribers re-render only when the variant changes and `makeStyles` hits its cache.

### High-contrast colors are derived, not hand-picked

`highContrastColors` takes a palette's colors and moves each text, status, icon and border color away from the surfaces with `readableOn` (same hue and saturation, lightness only) until it reaches its ratio: 7:1 for text and status colors (over the surfaces, the selected row and, for status colors, their own soft fill, re-derived with the same alpha in a few settling rounds), 4.5:1 for `textDim` and `borderStrong`, 3:1 for `border`, 7:1 for `accentInk` over the accent. Surfaces, the accent fill, the ANSI colors and the overlays stay as designed. Deriving keeps the five variants in step with any later palette change, and the test checks the result rather than the numbers.

### Reading the settings

`useAccessibilitySettings` (in `ThemeProvider`) reads `isDarkerSystemColorsEnabled` (iOS) or `isHighTextContrastEnabled` (Android) and `isBoldTextEnabled` (iOS) at start, subscribes to `darkerSystemColorsChanged` / `highTextContrastChanged` and `boldTextChanged`, and reads both again when `AppState` turns `active`, in case an event was missed while the app was suspended.

## Risks / Trade-offs

- [Dracula's and Mocha's danger and accent text get much paler at 7:1 over their soft fills] → that is what the ratio costs on those surfaces; the hue stays.
- [Android has no Bold Text API in React Native] → only iOS follows Bold Text; Android's font weight adjustment (12+) is left for later.
- [Not verified on hardware] → the PR test plan keeps a device pass with both settings on.
