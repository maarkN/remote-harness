## 1. Contrast helpers

- [x] 1.1 `core/theme/contrast.ts` (`parseHex`, `luminance`, `contrast`, `composite`, `readableOn`) exported from `core/theme`; `contrast.test.ts` covers known ratios, compositing, an already-readable color, darkening on light and lightening on dark backgrounds, the black/white limit and a non-hex input

## 2. Palettes

- [x] 2.1 `palettes.ts`: new values for Dark, Light, Dracula, Mocha and Latte (text colors, `textDim`, `*Soft`, diff tints) and `TEXT_COLORS` / `TextColorName`
- [x] 2.2 `palettes.test.ts` uses `contrast.ts` and checks text colors at 4.5:1 on the three surfaces, `text`/`textMuted` on the selected row, status colors and `accentText` on their soft fill over `background` and `surface`, `accentInk` on `accent`, `textDim` at 3:1; the test passes and fails with the old values

## 3. Text never in `textDim`

- [x] 3.1 `Text`, `Badge`, `Button`, `SwipeableRow`, `LinkifiedText` and the color maps feeding text take `TextColorName`; every `textDim` text moves to `textMuted`; typecheck passes
- [x] 3.2 Every placeholder uses `textMuted`; a guard test forbids `textDim` in `placeholderTextColor` and `color:` styles

## 4. Profile colors

- [x] 4.1 `readableTextColor` / `textBackgrounds` in `core/theme/contrast.ts`; `ProfileTag`, `ProfilesCard` (list and sheet), `NotificationsCard`, `MuteControls` and `NewSessionScreen` use it; a test shows every setup default color and agent color reaches 3:1 bold and 4.5:1 regular in all five themes

## 5. Docs and verification

- [x] 5.1 `CLAUDE.md` lists the dark theme's new secondary color
- [x] 5.2 `pnpm turbo run typecheck test` (without the Go relay), Biome with `--error-on-warnings` and `npx expo export --platform ios` are green
- [x] 5.3 The PR test plan lists a visual pass of the five themes (session list with badges, a permission card, Settings) on a device or simulator
