## Context

Live Activity buttons are `@expo/ui` `Button`s with a `target` string. `expo-widgets` renders them in the widget extension as `SwiftUI.Button(intent: LiveActivityUserInteraction(source:target:))`, a `LiveActivityIntent` that iOS performs in the app's process and that posts the target to the app (`addUserInteractionListener`, `push/background.ts`). Home Screen widget buttons whose target starts with `app:` use the same intent (our patch). `LiveActivityUserInteraction` has no `authenticationPolicy`, so it defaults to `.alwaysAllowed`.

## Goals / Non-Goals

**Goals:** Allow never runs on a locked device; Deny stays one tap; the change is visible in the layout code.

**Non-Goals:** the Android notification (its Allow already needs an unlock), the widget's layout (#664), the Dynamic Island's other views (#663).

## Decisions

- **A second intent, chosen per button.** `authenticationPolicy` is static, so one intent type can't require an unlock for Allow and not for Deny. The patch adds `AuthenticatedLiveActivityUserInteraction`, identical to `LiveActivityUserInteraction` but with `static var authenticationPolicy: IntentAuthenticationPolicy = .requiresAuthentication`, and both button views pick it when the target asks for it.
- **An `auth:` marker in the target, not a check on `allow:`.** The patch stays generic like its `app:` prefix: `auth:` first on a Live Activity target, right after `app:` on a widget target. The layout then says which button needs the unlock. Alternative considered: the patch looks for `allow:` itself; rejected because it hides app semantics in the library and the layout no longer shows it.
- **The app refuses an unmarked Allow.** `liveAction` and `parseWidgetTarget` accept `allow` only with the marker (Deny with or without), so a stale layout or a future button can't approve without the unlock.
- **`.requiresAuthentication`, not `.requiresLocalDeviceAuthentication`.** Same as the notification action: one unlocked device suffices (an unlocked Apple Watch running the intent on a locked iPhone).
- **Open link removed, not turned into a button.** Tapping the card already opens the session through the activity's `widgetURL`; Android keeps its Open action, so `labels.open` and `link` stay in the props.

## Risks / Trade-offs

- [The unlock prompt on a Live Activity can't be checked in CI or on the simulator] → checked by hand on a device before closing the acceptance item.
- [An OTA update with the new layout on an old binary] → targets carry `auth:`, the old native code ignores it and runs Allow without the unlock, as today; the JS still accepts it. The fix lands with the next binary.
- [Regular-size buttons are taller] → the waiting card has no phrase line or progress bar, so it should keep within the 160 pt iOS gives a Live Activity; checked on a device with the unlock prompt.
