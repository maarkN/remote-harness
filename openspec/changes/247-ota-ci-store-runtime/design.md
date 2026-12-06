## Context

`publish-update.mts` resolves each platform's runtime with `expo-updates runtimeversion:resolve` (fingerprint policy). The fingerprint covers the Expo config and the files it points at, so these inputs all count:
- the env values that `app.config.ts` reads: `REMOTE_HARNESS_UPDATES_URL`, `APPLE_TEAM_ID` and `REMOTE_HARNESS_PUSH_RELAY_URL`;
- whether the Firebase files exist, since `googleServicesFile` is set only then;
- the Firebase files' bytes.

Measured on v1.3.1 in a clean checkout:

| Inputs | iOS | Android |
|---|---|---|
| CI as it is: URL + team | `13d9f260` | `7605c0f1` |
| + push relay | `64c30418` | `8b2bef3a` |
| + Firebase files | `4f88f343` | `ab1d03a2` |
| + both (store builds) | `ca070d8e` | `2298ae2f` |
| + both, plist with one extra newline | `ea54e5b1` | `1b32b067` |

## Decisions

- **The Firebase files are stored as base64 secrets.** Their exact bytes are part of the runtime, and base64 keeps them intact through the secret store and the shell. They are git-ignored because each person building the app brings their own Firebase project, so committing them is not an option.
- **The push relay URL is written in the workflows**, the same way they already set the updates URL. It is a public address, and it must match what the store builds embed.
- **A missing secret stops the publish.** Publishing without the Firebase files would put the update on a runtime that no build has, so the check step requires all four secrets, the same way it already requires the key and the token.
- **The development trigger is `release: published`, filtered to pre-releases.** The `prereleased` event type does not fire for a pre-release published from a draft, while `published` does. On a release event the checkout is the tag, so the channel gets exactly the tagged commit. `workflow_dispatch` stays, for a manual publish of a chosen branch.
- **The target of the pre-release is not checked.** `--target development` is the documented way to cut one. A pre-release cut from `main` would only publish released code to the development channel, which is harmless.

## Risks / Trade-offs

- [Store builds made with other Firebase bytes] → the CI's runtime stops matching again. Mitigation: `CONTRIBUTING.md` says to build with the same files as the secrets, and to compare `make publish-ota-dry`'s runtimes with the builds' before publishing.
- [A pre-release published by a workflow with `GITHUB_TOKEN`] → it would not trigger the workflow, since GitHub does not chain those events. Pre-releases are cut by hand or with `gh`, so this does not apply today.
