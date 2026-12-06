## 1. App icon preference

- [x] 1.1 `resolveAppIconName` / `iconToApply` with `followsSystem` (Match theme keeps the original icon with the System theme), default `original`; picker preview and the Match theme hint in en-US, pt-BR and es-ES (tests)

## 2. Icons and launch screen

- [x] 2.1 `icons.mts`: dark and tinted variants of the main icon and of each alternate (transparent background); regenerate
- [x] 2.2 `app.config.ts`: `ios.icon` `{ light, dark, tinted }`, alternate icons with variants, iOS splash with solid light/dark colors and no image, Android splash unchanged (config test)

## 3. Verification

- [ ] 3.1 `pnpm turbo run typecheck test` (without the Go relay), Biome with `--error-on-warnings`, `npx expo export --platform ios`, `npx expo prebuild --platform ios` (app icon sets with the appearances, plain launch storyboard)
- [ ] 3.2 PR test plan lists the device checks (light/dark/tinted Home Screen with and without an alternate icon, no icon alert on an appearance switch, launch screen in both modes)
