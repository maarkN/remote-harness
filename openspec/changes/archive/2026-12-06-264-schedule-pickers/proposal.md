## Why

The schedule editor asks for "Date (YYYY-MM-DD)" and "Time (HH:MM)" as text and answers a slip with "Time as HH:MM.", and the new session's folder is free text without the Recent and Browse pickers New session already has (#657, part of the HIG review #640). HIG `entering-data.md`: "When possible, offer choices instead of requiring text entry… consider using a picker"; `pickers.md`: "Use a compact date picker when space is constrained."

## What Changes

- The date and time of a schedule come from the system's pickers: SwiftUI's compact `DatePicker` on iOS (dates from today on), the Material date and time dialogs on Android, both from `@expo/ui`, which the app already ships — no new native dependency, so the change reaches phones over the air. They show the phone's region format; a once schedule starts on tomorrow's date.
- The labels lose their format hints ("Date", "Time") and the format errors become "Choose a date." / "Choose a time." (kept only as a guard).
- The new session's folder keeps its field and gains **Recent** (the profile's recent folders, with search) and **Browse** (the folder browser), reusing New session's `RecentFoldersList` and `DirectoryBrowser` as pages of the editor's sheet.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `scheduled-prompts`: "Managing schedules from the app" (date and time pickers, Recent and Browse for the folder).

## Impact

- App only: `src/features/schedules` (`WhenPickers`, editor form and sheet pages, picker helpers in `logic.ts` with tests), i18n catalogs (en-US, pt-BR, es-ES).
- The issue suggested `@react-native-community/datetimepicker` with `minuteInterval={5}`; `@expo/ui`'s pickers avoid a new native module (and a store build) but have no minute interval, so any minute can be picked.
