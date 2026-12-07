## Why

The Keyboard shortcuts sheet shows "With a hardware keyboard. On Android, Ctrl stands for ⌘." on iPad, in the three languages. App Review guideline 2.3.10: "don’t include names, icons, or imagery of other mobile platforms or alternative app marketplaces in your app or metadata, unless there is specific, approved interactive functionality." The review of the first App Store submission (v1.5.0) found it (#724, part of #640). The store metadata already keeps App Store and Google Play variants for this reason; the app's own texts had no such rule.

## What Changes

- `shortcuts.hint` becomes "With a hardware keyboard." (and its pt-BR and es-ES equivalents); a new `shortcuts.hintAndroid` adds "Ctrl stands for ⌘." and the sheet picks it on Android.
- `liveStatus.hint`, which names Android and has had no caller since its card was removed, is deleted from the three catalogs.
- A catalog test fails when a text names Android, Google Play, Play Store or Google Assistant (in any of the three languages) and is not listed as Android-only.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `i18n`: new "Other platforms in the copy" requirement.

## Impact

- App: the three catalogs, `KeyboardShortcutsSheet`, `src/core/i18n/i18n.test.ts`.
- No daemon, protocol or native change. App Review sees it only in a new store build.
