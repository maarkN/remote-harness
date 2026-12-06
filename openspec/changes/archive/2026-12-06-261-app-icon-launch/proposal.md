## Why

The alternate app icon defaults to "Match theme" with the System theme, so when the iPhone switches light/dark the app calls `setAlternateAppIcon` and iOS shows the icon-change alert; the alternates are flat PNGs without dark or tinted variants, and the main icon is an opaque PNG, so iOS derives its dark and tinted looks from the whole square, background included. The launch screen is always `#0D0D0D` with a 220 pt mark while the first screen in light mode is `#F3F3F1` with a small mark: a dark-to-light flash (#665, part of the HIG review #640). HIG `app-icons.md` › Appearances: "Keep your icon's features consistent across appearances." / "Alternate app icons in iOS and iPadOS require their own dark, clear, and tinted variants."; `launching.md` › Launch screens: "Design a launch screen that's nearly identical to the first screen of your app" / "don't include logos or other branding elements unless they're a fixed part of your app's first screen" / "matches the device's current… appearance mode."

## What Changes

- The app icon preference defaults to **Original**; **Match theme** follows only a theme the user picked, and with the System theme it keeps the original icon, so the phone's light/dark switch never changes the icon nor shows the alert. The picker row says so and previews accordingly.
- `scripts/icons.mts` generates a dark (accent mark on transparent) and a tinted (white mark on transparent) variant for the main icon and for each alternate; `ios.icon` and the alternate icons get `{ light, dark, tinted }`.
- The iOS launch screen is a solid `#F3F3F1` (light) / `#0D0D0D` (dark) with no image; Android keeps its splash.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `app-shell`: "App icon" (dark and tinted variants), "App icon follows the theme" (Original by default, Match theme never follows the System appearance), new "Launch screen".

## Impact

- App: `features/settings` (`app-icon.ts`, `app-icon-store.ts`, `app-icon-picker.ts`, `AppIconCard.tsx`), i18n catalogs, `app.config.ts` (`ios.icon`, alternate icon variants, splash), `scripts/icons.mts` and the generated PNGs.
- The icon and launch screen changes are native: they ship with the next store build. The preference default and the Match theme rule ship over the air.
