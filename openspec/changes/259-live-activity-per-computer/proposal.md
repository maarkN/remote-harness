## Why

The Live Activity does not follow Apple's layout guidance: the compact trailing timer is up to 56 pt wide with no variant for a Dynamic Island limited in width, and the minimal view tells working from waiting only by the color of a dot; the background is the app theme's color in both system appearances, with no keyline or system action color; the Lock Screen card stacks up to seven lines of 11–12 pt regular text; the header is the whole app icon in a container and the agents are colored squares; every running session gets its own activity, so three or four stack on the Lock Screen; and the folder and the current step show on a locked phone (#663, part of the HIG review #640). HIG `live-activities.md` › Creating Live Activity layouts: "adapt your compact and minimal presentations to fit inside a 28pt-diameter circle"; › Minimal presentation: "display updated information rather than just a logo"; › Lock Screen presentation: "choose a color that works well in both modes or a different color for each appearance"; › Best practices: "Use large, heavier-weight text — a medium weight or higher" / "If you include a logo mark, display it without a container… Don't use the entire app icon." / "redact views that may contain sensitive information"; › Starting, updating, and ending: "prefer a single Live Activity that uses a dynamic layout and rotates through events."

## What Changes

- **One activity per computer.** The phone keeps at most one Live Activity per computer. Sessions that start working while it exists join it instead of starting another, and the daemon keeps it showing the session that needs the user first (waiting, then a finished turn, then working; the latest change first) with a summary of the others ("2 working · 1 waiting"). Its alerts follow the session it shows. The activity ends once no session it follows is live or inside its done window. The daemon announces this in `auth.ok` (`live.shared`); with an older daemon the app keeps one activity per session.
- **Auto-start only for followed sessions.** With a daemon that supports follows, the app starts the live status for a session that begins working only when this phone follows it (directly or by its profile); a followed session started on the computer joins the computer's activity instead of starting one by push.
- **Dynamic Island.** The minimal and compact trailing views carry the state by an SF Symbol (`hand.raised.fill` waiting, `checkmark` done) or, working, a short timer, and both have a variant that fits a 28 pt circle, used when the island is limited in width (iOS 27, through the `expo-widgets` patch).
- **Colors.** The activity picks its palette by the system appearance: the app sends a light and a dark palette (its theme for the matching appearance, the default light or dark theme for the other) and the daemon echoes both. The Dynamic Island keyline and the system action color follow the state color (`expo-widgets` patch).
- **Density.** Lock Screen text is 13 pt or larger and medium weight or heavier; the "notified … ago" time and the counters line are gone (the progress bar stays).
- **Marks.** The header shows the transparent mark as a tinted template image instead of the whole app icon; agent badges become the agent glyph in its color, without the square.
- **Privacy.** The folder, the current step and the opted-in task are `privacySensitive`, so iOS redacts them when the Lock Screen hides sensitive content.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `live-status`: "Live status start" (followed sessions only, joining the computer's activity), "Live status content" (layout, colors, density, marks, privacy, summary), "Live status updates" (one activity per computer: focus, summary, alert and end), "Live status protocol" (`paletteLight`, `summary`, `live.shared`), "One live status per session" (now one per computer).

## Impact

- Protocol: `LiveStatusProps.summary` and `paletteLight`, `live.register` / `LiveFollowDevice` `paletteLight`, `auth.ok.live.shared`.
- Daemon: `features/live-status` (groups of sessions sharing an activity token, focus and summary, token rotation, followed sessions joining an existing activity), i18n.
- App: `features/live-status` (`SessionActivity.tsx`, `use-live-status.ts`, reconcile, palettes), `scripts/icons.mts` and the generated assets, `app.config.ts` (template mark), i18n.
- `patches/expo-widgets@57.0.26.patch`: limited-width variants, keyline tint and system action color. Native and asset changes ship with the next store build; the layout and the daemon changes work with older builds (without the limited variants and tints).
