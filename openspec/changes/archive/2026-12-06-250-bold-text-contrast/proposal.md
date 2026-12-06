## Why

The whole UI is drawn in JetBrains Mono and never reads the system's Bold Text or Increase Contrast settings, so turning either on changes nothing (#646, part of the HIG review #640). Borders are also weak for people who need more contrast (`border` 1.19–1.56:1 against the background). HIG, `typography.md › Using custom fonts`: "System fonts… respond when people turn on accessibility features, such as Bold Text. If you use a custom font, make sure it implements the same behaviors."; `accessibility.md › Vision`: "ensure it at least provides a higher contrast color scheme when the system setting Increase Contrast is turned on."

## What Changes

- **Bold Text.** With Bold Text on (iOS), every text and text field is drawn one weight heavier: regular → medium, medium → bold, bold → extra bold, italic → medium italic. The fonts become part of the theme, so `Text`, text fields, the markdown renderer and the navigation bar title all follow it; the app loads JetBrains Mono ExtraBold and Medium Italic.
- **Increase Contrast.** With Increase Contrast on (iOS; High contrast text on Android) each of the five themes switches to a high-contrast variant derived from it: same surfaces and accent fill, with `text`, `textMuted`, `accentText` and the status colors at 7:1 or more (also over their soft fills), icons (`textDim`) at 4.5:1, `border` at 3:1 and `borderStrong` at 4.5:1, keeping each color's hue.
- **Following the system.** Both settings are read at start, on their change events and when the app comes back to the foreground; the theme store keeps them as flags and resolves one stable theme object per combination, so cached styles stay valid.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `app-shell`: new requirements "Bold Text" and "Increase Contrast".

## Impact

- App only: `core/theme` (`tokens.ts` font families, `palettes.ts` `Palette`/`Theme`, new pure `high-contrast.ts` and `variants.ts` with tests, the store flags, `use-accessibility-settings.ts`, `ThemeProvider`), `ui/Text.tsx`, `ui/stack-options.ts`, `app/_layout.tsx` (two more faces) and the 22 components whose styles named a static font family (now `theme.fonts`). A source test keeps components from importing the static families.
- The raw terminal (xterm), the home screen widgets and the Live Activity keep their own fonts.
- No protocol or daemon changes.
