## Context

Live statuses are one per session: the daemon's `LiveStatusService` keeps an entry per registered session (status reducer, transcript follow, done window, throttle) and sends each to its own activity token; the app starts an activity per session that turns `running` and persists `sessionId → activityId`. The layout (`SessionActivity.tsx`) runs in the widget's JS runtime (`expo-widgets`), which only knows the slots of `LiveActivityLayout` and renders them in `WidgetLiveActivity.swift`; the activity's tap URL is its static `url` attribute.

## Goals / Non-Goals

**Goals:** one Live Activity per computer on iOS that follows several sessions and shows the one that needs the user first; Dynamic Island minimal/compact views that carry the state and fit a limited island; colors per system appearance with keyline and system action colors; a lighter Lock Screen card; a mark without a container and agent glyphs; redaction of folder, step and phrase.

**Non-Goals:** one notification per computer on Android (its notifications stay per session); changing the follow model (follows stay per session and per profile); rotating through events on a timer.

## Decisions

### Grouping by activity token in the daemon

No new message: the app makes sessions share an activity by registering each with the same activity token. The daemon groups the iOS registrations of one phone (`fcmToken`) with the same `activityToken` (and no pending push-start) into one activity:

- Each entry keeps its own status, transcript follow, done window and throttle.
- A send for any member goes to the shared token with the props of the group's **focus**: the member with the highest rank (waiting 3, done 2, working 1, closed 0), then the latest `changedAt`. `summary` counts the other members by state, translated by the daemon (`live.summary`), empty for a group of one.
- A member's flush sends only when it is the focus after the change or its state changed (the summary or the focus may change); step updates of a member that is not shown send nothing.
- Alert (from #662) only when the member that needs attention is the focus after the change.
- A member that becomes final (done window over, closed, muted) leaves the group; with members left, the activity gets an update with the next focus instead of `end`.
- Token rotation: registering a session with a new token for a group moves every member with the old token to the new one.
- `activityOn(fcmToken)` returns a registration of that phone with its own activity token (token and relay grant, which seals it); a followed turn joins it instead of a push start.
- `auth.ok.live.shared: true` tells apps they may share.

Old apps never share a token, so every group has one member and nothing changes for them. A new app with an old daemon keeps one activity per session (`live.shared` absent).

### App: one activity per computer

`useLiveStatus` keeps its per-session `Tracked` entries; with `shared`, a session that starts while a tracked entry has an activity reuses that instance and registers its token. Ending happens only when no tracked entry uses the instance; local updates are skipped for an instance shared by more than one session (the daemon drives it). `reconcileActivities` gains a `shared` option that lets several records adopt the same activity. The persisted map stays `sessionId → { activityId, doneAt }`.

Auto-start: `sessionsToStart` takes the followed set when the daemon supports follows; the existing "follow a working session starts it" path is unchanged.

### Tap target

The activity's static URL names the session it started with. The `expo-widgets` patch lets the layout return a `url` string that wins over the attribute, so the tap opens the focused session (`props.link`).

### Layout and the `expo-widgets` patch

- The layout returns extra keys the patched Swift reads: `compactTrailingLimited` / `minimalLimited` (chosen by a small view that reads `isDynamicIslandLimitedInWidth` on iOS 27), `keylineTint` and `systemActionColor` (hex strings applied with `keylineTint(_:)` and `activitySystemActionForegroundColor(_:)`), and `url`. Older builds ignore the extra keys.
- Palette by `environment.colorScheme`: `paletteLight` (fallback: light theme literals) or `palette` (fallback: dark theme literals). The app sends `palette` = its theme when dark, else the dark theme; `paletteLight` = its theme when light, else the light theme.
- Card: 13 pt+ medium text; no "notified … ago", no counters line; the summary sits on the right of the times row; `privacySensitive()` on the place line's folder, the current step and the phrase line.
- Minimal / compact trailing: `hand.raised.fill` (waiting), `checkmark` (done), `xmark` (closed), short timer (working), with limited variants at 28 pt.

### Marks

`scripts/icons.mts` renders `live-activity-icon.png` as the transparent mark and the agent PNGs as the glyph in the agent color without the square; `app.config.ts` marks `LiveActivityIcon` as a template image in the widget's asset catalog. Asset names do not change, so older builds keep their PNGs and the layout works with both.

## Risks / Trade-offs

- [Focus hides events] A finished turn of a session that is not shown does not alert and gets no plain push (#662) → it shows in the summary, and becomes the focus as soon as nothing waits; this is the HIG's single activity that rotates through events.
- [Native parts] The limited variants, tints, tap URL and new PNGs need the next store build; the layout, the grouping and the palettes work over the air.
- [Auto-start] Sessions not followed get no live status from the app any more → the follow controls and "Follow new sessions" stay where they are; the settings text says so.
