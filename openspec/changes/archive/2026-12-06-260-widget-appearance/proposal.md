## Why

The widget draws with the app theme's hex values from the last snapshot, so it ignores the Home Screen's light/dark switch, and in StandBy (where iOS removes the background) dark text may sit on black. The medium widget's "Bash asks for permission" sits next to up to three session links with Deny and Allow only 6 pt apart and nothing saying which session asks for what; the app icon repeats in the top-left corner; the gallery description does not start with a verb, the circular accessory's label is 9 pt, and without a snapshot the widget shows only "Remote Harness" (#664, part of the HIG review #640). HIG `widgets.md` › Full-color: "Support light and dark appearances"; › Adding interactivity: "make sure people can tap or click them with confidence and without accidentally performing unintended interactions."; › Best practices: "a small logo in the top-right corner is sufficient."; › Previews and placeholders: "Begin a description with an action verb" / "Design a realistic preview"; › Displaying text in widgets: "11 points or larger".

## What Changes

- The snapshot carries a palette per system appearance (`palette` dark, `paletteLight` light) and the widget picks by `colorScheme`; without its background (StandBy, tinted, clear) it uses the dark colors.
- While a tool permission is pending, the medium widget hides the session rows and shows the request: its session's title, the tool with its short target (`Bash · pnpm test`, the protocol's table from #662), Deny and a prominent Allow 12 pt apart.
- No app icon in the widget header; the circular accessory's label is 11 pt; every text ≥ 11 pt.
- The gallery description starts with a verb in the three languages; before any snapshot, the widget draws a sample of its content (which WidgetKit redacts as the loading placeholder).

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `home-widgets`: "Widget snapshot" (request session and target, palettes per appearance), "iOS widgets" (appearance, StandBy, request block, no icon, text size, gallery description, preview).

## Impact

- App: `features/widgets` (`logic.ts`, `refresh.ts`, `SessionsWidget.tsx`), i18n catalogs (gallery description). The layout ships over the air; the gallery strings with the next store build (they are compiled into the widget extension).
- No protocol or daemon changes.
