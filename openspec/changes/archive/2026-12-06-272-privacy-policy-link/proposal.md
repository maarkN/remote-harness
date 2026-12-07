## Why

The app has no link to its privacy policy: Settings → App only links to the documentation. App Review Guideline 5.1.1(i) requires one inside the app: "All apps must include a link to their privacy policy in the App Store Connect metadata field and within the app in an easily accessible manner." The review of the first App Store submission (v1.5.0) found it missing (#722, part of #640).

## What Changes

- Settings → App gets a `Privacy Policy` button next to `Documentation`. It opens the policy in the app language: `https://remoteharness.app/<en|pt-br|es>/docs/privacy/`, the same URLs as the store listings' `privacyUrl` (`apps/mobile/store/metadata.ts`).
- The documentation and privacy policy addresses move to a pure module (`features/settings/links.ts`), with a test that keeps the app's privacy URL equal to the store listing's for every language.
- The label is translated in en-US, pt-BR and es-ES.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `app-shell`: "Settings screen" (the App section lists `Privacy Policy`).

## Impact

- App: `AppUpdatesCard`, a new `features/settings/links.ts` and its test, the three catalogs.
- No daemon, protocol or native change. App Review sees it only in a new store build.
