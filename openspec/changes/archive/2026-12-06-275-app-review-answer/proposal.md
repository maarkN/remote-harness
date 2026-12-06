## Why

App Review answered the first App Store submission (v1.5.0) with *Guideline 2.1 - Information Needed*: a screen recording from launch on a physical device, the purpose and audience, setup instructions, the external services, regional differences and documentation for third-party material, all in the Notes field (#725, part of #640). The answer lives in `apps/mobile/store/app-review-notes.md`, but nothing keeps it true: its first draft quoted labels the app had already renamed ("Leave demo", "Scan the QR code", "Forget this machine"), and it names Settings' "Report a Problem" with the shake button's "Report a problem". The listing also has the `ssh` keyword, though the app does not use SSH; guideline 2.3.7 asks for "keywords that accurately describe your app".

## What Changes

- A test reads `app-review-notes.md`: its notes text has at most 3,900 characters (the field takes 4,000, leaving room for the recording's link, the iPhone model and the iOS version), and every quoted label is an en-US catalog text or a demo session title.
- The notes quote Settings' "Report a Problem", and the shot list shows the Privacy Policy link of #722.
- Keywords: `ssh` leaves the three listings; pt-BR and es-ES get `vibe coding` in its place (en-US already has it and is at 99 of 100 characters).
- Out of scope, left to the maintainer in App Store Connect: the recording, the placeholders, China mainland availability, the export compliance answers and the resubmission.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `store-distribution`: "Store review access" (the App Review notes file and its test).

## Impact

- `apps/mobile/store/app-review-notes.md`, `apps/mobile/store/metadata.ts`, a new `apps/mobile/scripts/app-review-notes.test.ts`.
- No app code change. The keywords reach the store when the listing is uploaded (`scripts/store-metadata.mts`) or edited in App Store Connect.
