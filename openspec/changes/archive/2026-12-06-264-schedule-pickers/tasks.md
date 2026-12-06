## 1. Picker values

- [x] 1.1 `logic.ts`: `tomorrow`, `pickerValue`, `pickedDate`, `pickedTime`, `utcDay` / `dayOfUtc` (Android's UTC-midnight days); once forms start on tomorrow — Vitest tests

## 2. Editor

- [x] 2.1 `WhenPickers.tsx`: compact SwiftUI `DatePicker` (date from today, time) on iOS; Material date / time dialogs behind a field on Android (24-hour clock from the region)
- [x] 2.2 The editor uses them instead of the date and time text fields
- [x] 2.3 Folder: Recent and Browse buttons opening `RecentFoldersList` / `DirectoryBrowser` as pages of the editor's sheet (`SchedulePage`), the sheet's title and back button per page
- [x] 2.4 Strings: labels without format hints, "Choose a date." / "Choose a time.", Recent, the Android picker hint (en-US, pt-BR, es-ES)

## 3. Verification

- [x] 3.1 `pnpm turbo run typecheck test` (without the Go relay), Biome with `--error-on-warnings`, `npx expo export --platform ios`
