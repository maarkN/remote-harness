## 1. Theme

- [x] 1.1 `tokens.ts`: `FontFamilies`, `fonts` and `boldFonts` (one weight heavier)
- [x] 1.2 `palettes.ts`: the five definitions as `Palette`; `Theme` = palette + `fonts`, `highContrast`, `boldText`
- [x] 1.3 `high-contrast.ts`: `highContrastColors` with tests (7:1 text and status, also over soft fills; 4.5:1 icons and `borderStrong`; 3:1 `border`; 7:1 `accentInk`; surfaces unchanged; contrast never lowered) for the five themes
- [x] 1.4 `variants.ts`: `themeVariant` with one cached object per combination, with tests
- [x] 1.5 Store flags `highContrast` / `boldText` and `selectTheme` through `themeVariant`; `useAccessibilitySettings` in `ThemeProvider` (start, change events, `AppState` active)

## 2. Components

- [x] 2.1 `Text` reads the theme's fonts; the 22 components with a static font family, the markdown renderer and the navigation title use `theme.fonts`
- [x] 2.2 `app/_layout.tsx` loads JetBrains Mono ExtraBold and Medium Italic
- [x] 2.3 A source test keeps components from importing the static font families and checks every face is loaded

## 3. Verification

- [x] 3.1 `pnpm turbo run typecheck test` (without the Go relay), Biome with `--error-on-warnings` and `npx expo export --platform ios` are green
- [x] 3.2 iOS simulator (Release, offline demo): Increase Contrast on and off in the Light and Dark themes, and Bold Text on and off, both changed in Settings with the app running
- [x] 3.3 The PR test plan lists a device pass with Bold Text and Increase Contrast on
