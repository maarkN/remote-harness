## MODIFIED Requirements

### Requirement: Publisher and CI
`make publish-ota`, `make publish-ota-dry`, the `ota-development.yml` workflow and the `ota-production.yml` workflow SHALL publish to `https://remoteharness.app/api/updates/` with asset URLs under `https://remoteharness.app/api/updates/assets/`, and the repository MUST NOT contain a runtime link to `maarkn.dev`. `ota-production.yml` SHALL publish the `production` channel when a commit that touches the app lands on `main`. `ota-development.yml` SHALL publish the `development` channel when a GitHub pre-release is published (from the tagged commit) or when it is run by hand, and MUST NOT publish on a merge into `development` or on a full release. Both workflows SHALL resolve the same runtime version as the store builds of that commit: the same updates URL, `APPLE_TEAM_ID` and push relay URL, and `GoogleService-Info.plist` and `google-services.json` written byte for byte from repository secrets. A workflow MUST publish nothing when one of its secrets is missing.

#### Scenario: Pre-release on development
- **WHEN** the owner runs `make pre-release v1.4.0-beta.1`, which creates the pre-release `v1.4.0-beta.1` of `development`
- **THEN** CI publishes that tag's update to the development channel with the development token, and phones on that channel receive it

#### Scenario: Existing tag
- **WHEN** the owner runs `make pre-release v1.3.1-beta.1` and that tag already exists on `origin`
- **THEN** it stops with an error before creating a release, and nothing is published

#### Scenario: Merge into development
- **WHEN** a commit lands on `development`
- **THEN** no OTA workflow publishes

#### Scenario: Merge into main
- **WHEN** a commit lands on `main`
- **THEN** CI publishes the production update to the Worker with the production token and phones on that channel receive it

#### Scenario: Same runtime as the store builds
- **WHEN** CI publishes the v1.3.1 commit whose store builds have runtime iOS `ca070d8e…` and Android `2298ae2f…`
- **THEN** the update is published for those same runtimes, and the installed store builds can apply it

#### Scenario: Missing Firebase secret
- **WHEN** `FIREBASE_IOS_PLIST_B64` is not set
- **THEN** the workflow publishes nothing and leaves a notice naming the secrets it needs
