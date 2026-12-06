## Why

The first run does not follow Apple's privacy and onboarding guidance (#656, part of the HIG review #640; App Review guideline 5.1.1 risk). Pre-permission buttons say "Allow" right before the system alert; notifications are requested by themselves as soon as the app connects after pairing, with nothing saying why; the first screen is a mandatory Language step although "Same as the phone" is already resolved, and it points to a "Settings → Language" that does not exist; Settings → Permissions asks for full photo library access the system picker never needs; denied permissions explain where to go instead of offering a button; and the iOS purpose strings are passive. HIG `privacy.md`, `onboarding.md` and `writing.md`.

## What Changes

- **First launch opens on Pair**, in the language "Same as the phone" resolves to. The Language step and its route go away; the language stays in Settings → App, whose card gains an **Open Settings** button to the phone's settings for the app (where iOS and Android 13+ set a per-app language that "Same as the phone" follows). No copy points to a missing place.
- **Notifications are asked in context.** Connecting never shows the system prompt. Right after the name step, when this phone was never asked, push is on for it and the build has push, a **Notifications** step explains what arrives ("when a session finishes or needs you", never the conversation) with **Continue**, which shows the system prompt, and **Not Now**. Settings → Notifications says "not asked yet" with **Request Access…**, and turning the Push toggle on asks too. An already granted permission keeps registering on each connection as before.
- **Honest pre-permission buttons**: "Continue" on the pairing camera card, "Request Access…" on the rows of Settings → Permissions; no custom button labeled "Allow" opens a system alert.
- **No Photos row**: the system photo picker needs no library access, so Settings → Permissions stops reporting and requesting it.
- **Open Settings at every denial**: the pairing camera card, the composer's camera, the problem report's camera and audio note, and voice recording.
- **Active-voice purpose strings** in en, pt-BR and es ("Remote Harness uses the camera to scan…"), and the pairing camera copy no longer says "only".
- Strings in en-US, pt-BR and es-ES.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `i18n`: "App language" drops the first-launch step and adds the link to the phone's settings.
- `app-shell`: "Authenticated connection" opens the pairing screen at once without credentials.
- `app-pairing`: "Pairing code scan" goes from the name step to the notifications step when it is due.
- `push-notifications`: "Device registration" asks for permission only in context; "Push visibility and test" shows the not-asked state with Request Access….
- `system-permissions`: "Permissions screen" and "Phone permissions" use Request Access… and drop Photos; new requirement "Permission requests in context" (pre-permission labels, Open Settings at each denial, purpose strings).

## Impact

- App only: `app/(main)/_layout.tsx`, `app/_layout.tsx`, `app/language.tsx` (removed), new `app/notifications-intro.tsx`; `core/i18n/language-store.ts`; `features/language` (step removed, card link); `features/push` (permission check/request split out of `use-push.ts`, intro screen, summary); `features/pairing` (camera card, name step exit); `features/system-permissions`; `features/attachments`, `features/autocomplete/SmartComposer.tsx`, `features/error-reports/components/AttachmentsSection.tsx`, `features/voice/components/RecordingOverlay.tsx`; i18n catalogs.
- `app.config.ts`: the iOS purpose strings (Info.plist) change, so they reach phones with the next store build; the rest ships over the air.
- No protocol or daemon changes.
