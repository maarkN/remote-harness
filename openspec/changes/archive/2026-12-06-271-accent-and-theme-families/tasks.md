## 1. Theme families

- [x] 1.1 `core/theme/resolve.ts`: families, their halves, `resolveThemeName(family, system)`, `migrateThemePreference`; tests
- [x] 1.2 Store reads and migrates the saved value; `ThemeProvider` leaves the native scheme to the phone
- [x] 1.3 Settings: theme picker rows per family (both halves in the swatch, "Mocha · Latte"), row label and "Mocha now · follows the system", section summary; tests
- [x] 1.4 App icon: Match theme follows the family (original, Mocha, Dracula); tests
- [x] 1.5 Live status and widget palettes are the family's two halves; tests

## 2. Session states

- [x] 2.1 `HourglassClock` icon (react-native-svg) and `StateBadge` with an icon, label and tone per state (spinning arc still under Reduce Motion)
- [x] 2.2 Labels in pt-BR, en-US and es-ES ("trabalhando / esperando você / parada / encerrada")
- [x] 2.3 `SessionRow`: accent border while waiting, neutral selection, text-colored keyboard focus, muted pin, follow and draft markers
- [x] 2.4 Waiting strip, permission and handover cards and the in-app notices of a waiting session in the accent
- [x] 2.5 Subagents and workflow agents: running neutral; the session menu's running dot in the text color

## 3. List header

- [x] 3.1 `ListTitle` without the mark; Android's collapsing header without the sliding mark

## 4. Live Activity and widgets

- [x] 4.1 Protocol: `steps` in `LiveStatusProps`; daemon `liveProps` fills it from the turn's tool count; tests
- [x] 4.2 `scripts/icons.mts`: the mark with one, two and three waves and the three state symbols as template PNGs; `app.config.ts` adds them to the widget extension's catalog; config test
- [x] 4.3 `SessionActivity`: waiting in the accent, working in the text color, the waving mark (wave count from `steps`) and the state images in the Dynamic Island; the wave count as a tested pure function
- [x] 4.4 iOS and Android widgets: waiting and pending in the accent, running in the text color

## 5. Docs

- [x] 5.1 ADR-0010 accepted; prototype page linked from the identity index (its Dynamic Island section matches the built behavior: one wave more per step); glossary entries for theme family and waiting for you

## 6. Verification

- [x] 6.1 Typecheck, tests and Biome for the workspace
- [x] 6.2 `npx expo export --platform ios` bundles
- [x] 6.3 The PR test plan lists the device passes: the list in grayscale and in the five themes, Settings → Appearance with the three families and the phone switching appearance, the waiting strip, the Live Activity and the Dynamic Island through a turn, the widgets
