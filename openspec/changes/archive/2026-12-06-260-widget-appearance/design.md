## Context

The widget runs in `expo-widgets`' JS runtime and gets the app's snapshot (from the App Group timeline); its environment has `colorScheme`, `widgetRenderingMode` and `showsContainerBackground`. WidgetKit renders `placeholder(in:)` redacted, and the gallery shows `getSnapshot`, which falls back to empty props before the app published anything.

## Decisions

- **Palettes per appearance.** The snapshot keeps `palette` (dark) and adds `paletteLight` from `livePalettes` (#663); the layout picks by `colorScheme`. When `showsContainerBackground` is false (StandBy, tinted, clear), it uses the dark palette: the system draws there on black or on its own material, and dark text would vanish.
- **Tinted and clear.** `@expo/ui` 57 has no `widgetAccentable` modifier, so everything renders in the primary group; nothing in the widget relies on color alone (counts and states are words), so it stays legible. Grouping an accent would need patches to both `@expo/ui` and `expo-widgets`; not worth it for this change.
- **Request block.** `WidgetRequest` gains `session` (title) and `line` (`toolLine(tool, toolTarget(tool, input))`, the protocol's table, nothing else of the input). While a request is shown, the session rows are hidden (no link next to Allow); Deny uses the bordered style and Allow the prominent one, 12 pt apart.
- **Sample before the first snapshot.** With empty props the layout draws English sample counts and rows; WidgetKit redacts it as the loading placeholder, and the gallery shows it as the preview until the app publishes.

## Risks / Trade-offs

- [Sample on a fresh install] A widget added before the app ever ran shows the sample until the first snapshot → only possible before the first launch; the placeholder is redacted while loading.
- [Gallery text] The description is compiled into the widget extension → the new wording reaches the gallery with the next store build.
