## Why

The app reports most outcomes with a modal alert: 15 of its 40 `Alert.alert` calls only say that something failed, 6 only inform (commit, push and pull request done, polishing unavailable, "Removed from a computer" right at launch), and two offer a choice that belongs in an action sheet (attach from camera or library, the shared-checkout options). The undo bar and the in-app notice go away on a timer even while VoiceOver is reading, the notice and the connection banner are not announced on iOS, seven screens show a static "loading…", and three copy actions give no sign that anything was copied (#655, part of the HIG review #640). HIG `alerts.md`: "Avoid using an alert merely to provide information." / "Avoid showing an alert when your app starts." / "Use an action sheet — not an alert — to offer choices related to an intentional action."; `accessibility.md`: "Minimize use of time-boxed interface elements."; `voiceover.md`: "Inform VoiceOver when visible content or layout changes occur."; `progress-indicators.md`: "Avoid vague terms like loading".

## What Changes

- A **transient status** bar, generalized from the undo bar: one line at the bottom of the screen with a success, failure or neutral tone, an optional action ("Open", "Undo") and a haptic for success and failure. It replaces every alert that only informs or only reports a failure of a quick action (mode, mute, follow, model, queue, schedules list, session actions, polishing unavailable, commit / push / pull request done).
- Failures of a form or panel show inline where they happen, as New session and Devices already do: the commit panel and the schedule editor.
- The transient status, the undo bar and the in-app notice stay on screen while a screen reader runs (with a Dismiss button) and are announced with `announceForAccessibility` on iOS; the connection banner is announced when it appears or changes.
- "Removed from a computer" is no longer an alert at launch: a card on the pairing screen when no computer is left, the transient status otherwise.
- Attaching (camera or library) and the shared-checkout choice open the native action sheet on iOS, anchored to the button on iPad; Android keeps its dialog.
- Loading shows an activity indicator with specific text ("Loading changes…") instead of a static "loading…".
- Copy actions confirm: the button's icon turns into a check with "Copied" for a moment, with a haptic; the session row's Copy path shows the transient status.
- Alerts that confirm a destructive or costly action stay alerts.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `app-shell`: new "Transient status and inline errors" requirement (no informational or error-only alerts, choices in action sheets, loading indicators, copy confirmation); "In-app notices" (no timer while a screen reader runs, announced on iOS).
- `app-computers`: "Devices settings" (how the app says this device was revoked).

## Impact

- App only: `src/ui` (transient status host and store, `TransientBar` shared with `UndoBar`, `LoadingRow`, choice sheet helper, `copyText` moved from the conversation feature), the screens and cards that called `Alert.alert` for information or failures, `NoticeBanner`, `ConnectionBanner`, `PairScreen`, `use-revoked-notice`; i18n catalogs (en-US, pt-BR, es-ES).
- No protocol, daemon or native change: reaches phones over the air.
