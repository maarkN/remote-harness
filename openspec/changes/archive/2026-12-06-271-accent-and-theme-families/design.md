## Context

The decisions and their trade-offs are in ADR-0010 and the prototype `docs/design/identity/states-and-themes.html` (approved by the user, including the icons they picked: an hourglass with a clock for waiting, a double check for idle, a folder with a check for ended, and the app mark with waves only in the Dynamic Island). This document covers how the code gets there.

## Goals / Non-Goals

**Goals:** one state meaning for the accent everywhere a session state is drawn; states that differ without color; theme families that follow the system; the waving mark in the Dynamic Island within what iOS allows.

**Non-Goals:** a Dracula light palette (Alucard); the desktop tray's colors; new palettes or contrast changes (the palette test already enforces 4.5:1 in every theme).

## Decisions

**Families in `core/theme/resolve.ts`.** `THEME_FAMILIES = ['remoteHarness', 'catppuccin', 'dracula']` and a table of each family's dark and light palette replace `ThemePreference`. `resolveThemeName(family, system)` reads the table. `migrateThemePreference(saved)` maps a saved family to itself and an older value (`system`, `dark`, `light`, `mocha`, `latte`, `dracula`) to its family, so the store reads either; the next change of family writes the new value under the same key. `ThemeProvider` stops calling `Appearance.setColorScheme`: the native scheme is always the phone's.

**Settings.** `theme-picker.ts` builds one row per family (label, the halves' short names "Mocha · Latte", selected) and the row label plus the "Mocha now · follows the system" line; the sheet's swatch shows both halves. The Settings section summary names the family. `resolveAppIconName(preference, family)`: Match theme gives the original icon for Remote Harness, `Mocha` for Catppuccin and `Dracula` for Dracula, and the `followsSystem` flag goes away (no family changes with the appearance).

**State pill.** `StateBadge` draws its own pill: an icon, the label, and a tone per state (`waiting` accent, `running` neutral with an outline, `idle` success, `ended` muted outline). Icons come from lucide (`LoaderCircle` spinning with Reanimated, still under Reduce Motion; `CheckCheck`; `FolderCheck`) and one custom `HourglassClock` in `src/ui/icons` drawn with `react-native-svg` (the hourglass cut around a filled clock with a mask, as in the prototype). The label keys change in the three languages (pt-BR "trabalhando / esperando você / parada / encerrada").

**Where waiting moves to the accent.** `SessionRow` (border), `WaitingStrip` (header text, border, card edges, soft fill), `PermissionCard` and `HandoverCard` (border, icon), `NoticeBanner` (the permission, question and plan notices). `warning` keeps every real warning (connection, shared checkout, limits, errors).

**Neutral running.** `subagents/sort.ts` and `workflows/logic.ts` map running to the muted badge tone and the `text` icon color; the session menu's running dot uses `text`.

**List header.** `ListTitle` drops the mark; `SessionsScreen` drops the sliding mark of Android's collapsing header (its shared values, measurements and slot), keeping the collapse itself.

**Live Activity and widgets.** The palette the app registers becomes the family's two halves (`livePalettes(family)`), so a Catppuccin user's Lock Screen card is Mocha in dark mode and Latte in light mode. The layouts map waiting and pending to `accent` and working to `text` (the `LivePalette` field names stay, so older daemons keep validating). In the Dynamic Island, a working session's compact leading and minimal views show `LiveActivityWaves<n>` (template images tinted with the text color), `n = ((steps − 1) mod 3) + 1`, or 3 without steps; the state symbols become template images too (`StateWaiting`, `StateIdle`, `StateEnded`) since SF Symbols has no hourglass with a clock nor a double check. A widget cannot run a timed animation, so each update of the turn advances one wave and iOS cross-fades the change.

**`steps` in the protocol.** `LiveStatusPropsSchema` gains `steps: z.number().int().nonnegative().default(0)`; the daemon's `liveProps` sets it from `status.toolCount`. The app's own local props leave it at 0, which draws the full mark.

**Assets.** `scripts/icons.mts` renders the three wave images from the mark's geometry (the bold weight, arcs dropped from the outside in) and the three state symbols from their SVG paths; `app.config.ts` lists them as template images in `LIVE_ACTIVITY_IMAGES`.

## Risks / Trade-offs

- [Migration changes behavior] People who picked Dark or Light now follow the phone. → It is the decision; Settings shows "follows the system" under the row.
- [Native assets] The layout is a JS string the app registers at run time (expo-widgets keeps it in the App Group), so it would update over the air, while the images live in the widget extension's catalog. A layout naming an image the binary lacks draws nothing. → Adding the images to `app.config.ts` changes the runtime fingerprint, so an OTA update of this change only reaches builds that have them: the layout and its images always arrive together, with the next store build.
- [Wave cadence] Pushes are throttled, so the waves may skip a step between two updates. → Acceptable: they still change with the work, never loop on their own.
