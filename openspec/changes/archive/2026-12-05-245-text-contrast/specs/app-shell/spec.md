## MODIFIED Requirements

### Requirement: Theme palettes
The app SHALL ship five palettes, each defining every semantic token and the 16 ANSI colors: Dark (default; background `#0D0D0D`, accent `#E8A33D`), Light (background `#F3F3F1`, accent `#E8A33D`, `accentText #925B09`), Dracula (background `#282A36`, accent `#BD93F9`, official terminal colors), Catppuccin Mocha (background `#1E1E2E`, accent `#FAB387`, official terminal colors) and Catppuccin Latte (background `#E6E9EF`, accent `#FE640B`, `accentText #A33E00`, official terminal colors). In every palette the text colors (`text`, `textMuted`, `accentText`, `success`, `warning`, `danger`, `info`) MUST reach a 4.5:1 contrast ratio over `background`, `surface` and `surfaceRaised`; `text` and `textMuted` MUST reach it over the selected row (`accentSoft` over `surface`); `accentText` and each status color MUST reach it over its own soft fill (`accentSoft`, `successSoft`, `warningSoft`, `dangerSoft`, `infoSoft`) composited over `background` and over `surface`; and `accentInk` MUST reach it over `accent`. `textDim` is decorative: it MUST reach 3:1 over the three surfaces and MUST NOT color text or placeholders, which use `textMuted` instead. A profile's color, where it paints a profile's name, SHALL keep its hue and have its lightness adjusted until it reaches 4.5:1 (3:1 for bold text) over the theme's surfaces and the selected row; a color that is not a hex color SHALL fall back to a theme text color. Agent colors MUST NOT change with the theme.

#### Scenario: Body text contrast
- **WHEN** the palette test runs
- **THEN** every theme's text colors over its three surfaces measure at least 4.5:1

#### Scenario: Status badges
- **WHEN** a session row shows a warning badge (warning text on `warningSoft`) in the Light or Latte theme
- **THEN** the text measures at least 4.5:1 against the fill as drawn over the card

#### Scenario: Latte accent as text
- **WHEN** a label is drawn in `accentText` on the Catppuccin Latte surface
- **THEN** it uses `#A33E00`, not the `#FE640B` fill, and reads at 4.5:1 or better

#### Scenario: Dim color stays decorative
- **WHEN** a component passes `textDim` as a text color or a placeholder color
- **THEN** the typecheck or the color guard test fails

#### Scenario: Readable profile name
- **WHEN** a profile colored `#E5C07B` (a setup default) is shown in bold on the Light theme
- **THEN** its name is drawn in a darker shade of that hue that reaches 3:1 over every surface, and the profile's stored color does not change
