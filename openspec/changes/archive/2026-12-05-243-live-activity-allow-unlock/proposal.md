## Why

While a tool permission waits, the Lock Screen Live Activity (and the expanded Dynamic Island) offers Deny, Allow and an Open link side by side, small (#642, part of the HIG review #640). The intent behind the buttons declares no authentication policy, so Allow tapped on a locked iPhone approves a command on the computer without Face ID, while the same Allow in the notification asks for it. The HIG (Live Activities › Offering interactivity) also asks to keep interactivity to few, clearly separated controls so people don't tap the wrong one.

## What Changes

- **Allow asks to unlock.** A permission's Allow on the Live Activity runs only after Face ID, Touch ID or the passcode when the iPhone is locked (`IntentAuthenticationPolicy.requiresAuthentication`), like the notification's Allow. Deny stays one tap.
  - The `expo-widgets` patch gains an authenticated variant of the in-app intent, picked by an `auth:` marker in the button target (`auth:allow:<requestId>` on the Live Activity, `app:auth:allow:<requestId>` on the Home Screen widget).
  - The app answers an Allow only when its target carries the marker, so no Allow can skip the unlock.
  - The Home Screen widget's Allow gets the same marker, so Allow never runs on a locked device on any surface.
- **Two controls only.** The waiting layout drops the Open link (tapping the card already opens the session); Deny and Allow use the regular control size, 12 pt apart.
- Native change: it needs a new app binary; an OTA update alone keeps the old intent (Allow works, without the unlock).

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `live-status`:
  - "Live status content": while waiting, only Deny and Allow (regular size, at least 12 pt apart), no Open link.
  - "Live status updates": Allow asks to unlock a locked iPhone, Deny doesn't; the app refuses an Allow that skipped the check.
- `home-widgets`: "iOS widgets": Allow only runs on an unlocked device.

## Impact

- `patches/expo-widgets@57.0.26.patch` (`ios/Widgets/AppIntent.swift`, `ios/Widgets/Buttons.swift`) and the patch hash in `pnpm-lock.yaml`.
- App: `features/live-status/SessionActivity.tsx` (waiting layout, Allow target), `features/live-status/logic.ts` (target format and parsing), `features/widgets/SessionsWidget.tsx` and `features/widgets/logic.ts` (Allow target), their tests.
- No protocol or daemon changes: `labels.open` and `link` stay in the props (Android's notification keeps its Open action).
