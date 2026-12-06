## 1. Workflows

- [ ] 1.1 Both OTA workflows set `REMOTE_HARNESS_PUSH_RELAY_URL`, require `FIREBASE_IOS_PLIST_B64` and `FIREBASE_ANDROID_JSON_B64` in the secrets check, and write the two Firebase files from them before publishing
- [ ] 1.2 `ota-development.yml` runs on `release: published` for pre-releases and on `workflow_dispatch`, and no longer on pushes to `development`
- [ ] 1.3 The secrets `FIREBASE_IOS_PLIST_B64` and `FIREBASE_ANDROID_JSON_B64` are set from the 1.3.1 store builds' files

## 2. Texts and docs

- [ ] 2.1 `updates.developmentBody` says the channel gets each beta of the next version, in en-US, pt-BR and es-ES
- [ ] 2.2 `CONTRIBUTING.md` → Channels: what triggers each channel, its secrets, and the inputs that must match the store builds
- [ ] 2.3 `CLAUDE.md`: the OTA rule for agents

## 3. Verification

- [ ] 3.1 A local resolve on this branch with the store builds' inputs gives the same runtimes as a manual *OTA (development)* run of this branch
- [ ] 3.2 `make openspec`, `pnpm turbo run typecheck test` (without the Go relay) and Biome with `--error-on-warnings` are green
