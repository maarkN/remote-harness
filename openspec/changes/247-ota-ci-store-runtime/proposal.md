## Why

The CI's over-the-air updates reach no store build. On 2026-12-05 the *OTA (production)* workflow published v1.3.1 for runtime iOS `13d9f260…` and Android `7605c0f1…`, while the 1.3.1 store builds have iOS `ca070d8e…` and Android `2298ae2f…`. The runtime version is a fingerprint of the native project, and the store builds were made with three inputs that CI lacks: the push relay URL (`REMOTE_HARNESS_PUSH_RELAY_URL`), `GoogleService-Info.plist` and `google-services.json`. The fingerprint hashes both Firebase files byte for byte. A local run with all three gives exactly the store runtimes, and a run with any one of them missing gives another runtime. The repository variable `APPLE_TEAM_ID` was also a different team, which the owner has since corrected.

The development channel is published on every merge into `development`. The owner wants it to move only when they cut a pre-release, so phones on that channel get chosen snapshots instead of every merge.

## What Changes

- Both OTA workflows set `REMOTE_HARNESS_PUSH_RELAY_URL=https://push.remoteharness.app` and write `apps/mobile/GoogleService-Info.plist` and `apps/mobile/google-services.json` from two new repository secrets, `FIREBASE_IOS_PLIST_B64` and `FIREBASE_ANDROID_JSON_B64`. The secrets hold the store builds' files, base64-encoded so the bytes survive. A workflow publishes nothing unless every secret it needs is set.
- **BREAKING (process)**: *OTA (development)* runs when a GitHub pre-release is published, such as `gh release create vX.Y.Z-beta.N --target development --prerelease`, and publishes the tagged commit. `make pre-release vX.Y.Z-beta.N` cuts one; it refuses a malformed tag and one that already exists, since GitHub ignores `--target` for an existing tag. The workflow can also be run by hand. Merges into `development` no longer publish, and full releases leave the development channel alone.
- *OTA (production)* keeps its trigger: the release merge into `main`.
- The app's "Follow development updates?" dialog says the channel gets each beta of the next version, in en-US, pt-BR and es-ES.
- `CONTRIBUTING.md` (channels and the runtime inputs) and `CLAUDE.md` (the rule for agents) describe both.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `updates-server`: the "Publisher and CI" requirement says what triggers each channel's publish, and requires CI to resolve the store builds' runtime.

## Impact

- `.github/workflows/ota-development.yml` and `.github/workflows/ota-production.yml`.
- `Makefile`: new `pre-release` target.
- Two new repository secrets, `FIREBASE_IOS_PLIST_B64` and `FIREBASE_ANDROID_JSON_B64`. They are already set, from the files the 1.3.1 store builds used.
- `apps/mobile/src/core/i18n/locales` (one text in each of the three catalogs).
- `CONTRIBUTING.md` and `CLAUDE.md`.
- No protocol, daemon or server changes.
