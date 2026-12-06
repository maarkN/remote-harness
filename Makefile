# Shortcuts for the common commands. `make` (or `make help`) lists them.
#
# Variables:
#   DEVICE=<name|udid>   phone or simulator for the app targets (default: Expo asks)
#   PLATFORM=ios|android publish-ota for a single platform (default: both)
#   CHANNEL=<name>       publish-ota channel (default: production; CI publishes development on a pre-release)
#   TAG=<vX.Y.Z-pre>     pre-release tag, same as `make pre-release vX.Y.Z-beta.N`
#   OTA_KEY=<path>       private key that signs OTA updates
#   IOS_LINK_DIR=<path>  folder of the install link: builds, the web token shared with install-android-link
#                        (default ~/.remote-harness-builds/ios)
#   STORE_DIR=<path>     where build-android-bundle and build-ios leave the store builds
#                        (default ~/.remote-harness-builds/store)
#   PROJECT=<id>         Firebase project for deploy-push-relay
#   REMOTE_HARNESS_UPDATES_TOKEN (or the older CLAUDE_REMOTE_UPDATES_TOKEN) must be in the environment for publish-ota (never stored here).
#   REMOTE_HARNESS_WEB_SSH=<user@host> server of remoteharness.app for deploy-web and the web install links
#   REMOTE_HARNESS_WEB_DIR=<path>      its folder on that server (default /srv/remote-harness-web)
#   REMOTE_HARNESS_RELAY_DIR=<path>    deploy-relay's folder on that server (default /srv/remote-harness-relay)

SHELL := /bin/bash
.DEFAULT_GOAL := help

MOBILE := apps/mobile
# Xcode workspace, scheme and product; `expo prebuild` derives it from the app name in app.config.ts.
IOS_APP := RemoteHarness
DAEMON := @remote-harness/daemon
APP := @remote-harness/mobile
# ~/.remote-harness-keys, or the folder used before the rename when only that one exists.
OTA_KEY ?= $(if $(wildcard $(HOME)/.remote-harness-keys/private-key.pem),$(HOME)/.remote-harness-keys,$(if $(wildcard $(HOME)/.claude-remote-keys/private-key.pem),$(HOME)/.claude-remote-keys,$(HOME)/.remote-harness-keys))/private-key.pem
IOS_LINK_DIR ?= $(HOME)/.remote-harness-builds/ios
STORE_DIR ?= $(HOME)/.remote-harness-builds/store

device_flag = $(if $(DEVICE),--device "$(DEVICE)",--device)
platform_flag = $(if $(PLATFORM),--platform $(PLATFORM))
CHANNEL ?= production

# `make pre-release v1.4.0-beta.1`: the word after the target is the tag (or TAG=...). It is also a
# goal for make, so it gets a rule that does nothing.
ifeq (pre-release,$(firstword $(MAKECMDGOALS)))
PRE_RELEASE_TAG := $(or $(TAG),$(word 2,$(MAKECMDGOALS)))
ifneq (,$(word 2,$(MAKECMDGOALS)))
$(eval $(word 2,$(MAKECMDGOALS)):;@:)
endif
endif

.PHONY: help install check lint-fix openspec \
	daemon-dev daemon-build \
	start ios-dev android-dev prebuild ios-devices install-ios install-ios-link install-android install-android-link \
	build-android-bundle build-ios publish-ios \
	publish-ota publish-ota-dry pre-release \
	deploy-push-relay deploy-relay deploy-relay-br

help: ## List the targets
	@if [ -t 1 ]; then c=$$'\033[38;2;217;119;87m'; r=$$'\033[0m'; b=$$'\033[1m'; fi; \
	awk -v c="$$c" -v r="$$r" -v b="$$b" 'BEGIN {FS = ":.*## "} \
		/^## / {printf "\n%s%s%s\n", b, substr($$0, 4), r} \
		/^[a-z][a-z-]*:.*## / {printf "  %s%-20s%s %s\n", c, $$1, r, $$2}' $(MAKEFILE_LIST)

## Workspace

install: ## Install the workspace dependencies (pnpm)
	pnpm install

check: ## Typecheck, tests and Biome (what CI runs)
	pnpm check

lint-fix: ## Biome with fixes
	pnpm lint:fix

openspec: ## Validate every OpenSpec spec and change
	@# The CLI is @fission-ai/openspec: the unscoped `openspec` npm package is an unrelated project.
	@# Pinned to the 1.x the specs were written with; 2.x warns on requirements over 500 characters,
	@# which --strict turns into failures on almost every spec.
	npx -y @fission-ai/openspec@1.12.0 validate --all --strict

## Daemon

daemon-dev: ## Run the daemon from source on 127.0.0.1 (--dev)
	pnpm --filter $(DAEMON) dev start --dev

daemon-build: ## Build dist/cli.js (used by the service and the remote-harness shortcut)
	pnpm --filter $(DAEMON) build

## App

start: ## Metro for the development builds
	pnpm --filter $(APP) start

ios-dev: ## Development build on the iOS simulator or a connected iPhone (DEVICE=...)
	cd $(MOBILE) && npx expo run:ios $(if $(DEVICE),--device "$(DEVICE)")

android-dev: ## Development build on the emulator or a connected Android phone (DEVICE=...)
	cd $(MOBILE) && npx expo run:android $(if $(DEVICE),--device "$(DEVICE)")

prebuild: ## Regenerate ios/ and android/ from app.config.ts (after native changes)
	cd $(MOBILE) && npx expo prebuild --clean

ios-devices: ## iPhones Xcode knows and whether they can be built to
	@cd $(MOBILE) && npx tsx scripts/ios-devices.mts

install-ios: ## Release build on a connected iPhone/iPad, no Metro needed (fresh ios/, DEVICE=...)
	@# Picks a reachable device first (or explains why DEVICE is not), instead of failing after the
	@# prebuild. Builds with xcodebuild itself: once APPLE_TEAM_ID pins the team, `expo run:ios` no
	@# longer passes the provisioning flags, so newly registered devices would never be added.
	@cd $(MOBILE) && udid=$$(npx tsx scripts/ios-devices.mts --udid $(if $(DEVICE),"$(DEVICE)")) && \
		npx expo prebuild --platform ios --clean && \
		echo "▸ xcodebuild (Release) for $$udid" && \
		xcodebuild -quiet -workspace ios/$(IOS_APP).xcworkspace -scheme $(IOS_APP) \
			-configuration Release -destination "id=$$udid" -derivedDataPath ios/build \
			-allowProvisioningUpdates -allowProvisioningDeviceRegistration build && \
		xcrun devicectl device install app --device "$$udid" \
			ios/build/Build/Products/Release-iphoneos/$(IOS_APP).app && \
		xcrun devicectl device process launch --device "$$udid" com.alvyntech.remoteharness

install-ios-link: ## Release build the iPhone installs from a Safari link on remoteharness.app (REMOTE_HARNESS_WEB_SSH)
	@# Development-signed like install-ios: the iPhone must already be registered in the team (one
	@# `make install-ios` with the cable does it).
	@cd $(MOBILE) && npx tsx scripts/ios-link.mts --check && \
		npx expo prebuild --platform ios --clean && \
		echo "▸ xcodebuild archive (Release)" && \
		xcodebuild -quiet -workspace ios/$(IOS_APP).xcworkspace -scheme $(IOS_APP) \
			-configuration Release -destination generic/platform=iOS -derivedDataPath ios/build \
			-archivePath ios/build/$(IOS_APP).xcarchive -allowProvisioningUpdates archive && \
		npx tsx scripts/ios-link.mts ios/build/$(IOS_APP).xcarchive "$(IOS_LINK_DIR)"

install-android: ## Release build on a connected Android phone (fresh android/)
	cd $(MOBILE) && npx expo prebuild --platform android --clean && \
		npx expo run:android $(device_flag) --variant release

install-android-link: ## Release APK on the same remoteharness.app link as install-ios-link (Android SDK, fresh android/)
	@cd $(MOBILE) && npx tsx scripts/android-link.mts --check && \
		npx expo prebuild --platform android --clean && \
		echo "▸ gradlew assembleRelease" && \
		(cd android && ./gradlew --quiet assembleRelease) && \
		npx tsx scripts/android-link.mts android/app/build/outputs/apk/release/app-release.apk "$(IOS_LINK_DIR)"

## Store builds

build-android-bundle: ## Google Play bundle (.aab) signed with the upload key, into STORE_DIR (fresh android/)
	@cd $(MOBILE) && npx tsx scripts/store-android.mts --check && \
		npx expo prebuild --platform android --clean && \
		npx tsx scripts/store-android.mts "$(STORE_DIR)"

build-ios: ## App Store build (.ipa) into STORE_DIR (fresh ios/; bump APP_VERSION before each upload)
	@cd $(MOBILE) && npx tsx scripts/store-ios.mts --check && \
		npx expo prebuild --platform ios --clean && \
		npx tsx scripts/store-ios.mts archive ios/build/$(IOS_APP).xcarchive && \
		npx tsx scripts/store-ios.mts export ios/build/$(IOS_APP).xcarchive "$(STORE_DIR)"

publish-ios: ## Upload the last build-ios to App Store Connect / TestFlight (REMOTE_HARNESS_ASC_* keys)
	@cd $(MOBILE) && npx tsx scripts/store-ios.mts upload "$(STORE_DIR)/RemoteHarness.ipa"

## OTA updates

publish-ota: ## Publish the app JavaScript over the air (CHANNEL=production, PLATFORM=ios|android)
	@test -n "$$REMOTE_HARNESS_UPDATES_TOKEN$$CLAUDE_REMOTE_UPDATES_TOKEN" || { echo "✗ set REMOTE_HARNESS_UPDATES_TOKEN (the server's publish token)"; exit 1; }
	@test -f "$(OTA_KEY)" || { echo "✗ signing key not found: $(OTA_KEY) (OTA_KEY=...)"; exit 1; }
	REMOTE_HARNESS_UPDATES_KEY="$(OTA_KEY)" pnpm --filter $(APP) ota:publish --channel $(CHANNEL) $(platform_flag)

publish-ota-dry: ## Export and sign without uploading (checks the key and the config)
	@test -f "$(OTA_KEY)" || { echo "✗ signing key not found: $(OTA_KEY) (OTA_KEY=...)"; exit 1; }
	REMOTE_HARNESS_UPDATES_KEY="$(OTA_KEY)" pnpm --filter $(APP) ota:publish --channel $(CHANNEL) $(platform_flag) --dry-run

pre-release: ## Pre-release of development, which the development OTA channel gets (make pre-release v1.4.0-beta.1)
	@# An existing tag would make GitHub ignore --target, so the tag must be new.
	@tag="$(PRE_RELEASE_TAG)"; \
	[ -n "$$tag" ] || { echo "✗ usage: make pre-release vX.Y.Z-beta.N"; exit 1; }; \
	[[ "$$tag" =~ ^v[0-9]+\.[0-9]+\.[0-9]+-[0-9A-Za-z.-]+$$ ]] || { echo "✗ $$tag is not a pre-release tag (vX.Y.Z-beta.N)"; exit 1; }; \
	if git ls-remote --exit-code --tags origin "refs/tags/$$tag" >/dev/null 2>&1; then echo "✗ tag $$tag already exists on origin"; exit 1; fi; \
	echo "▸ pre-release $$tag from origin/development" && \
	gh release create "$$tag" --target development --prerelease --generate-notes && \
	echo "✓ the OTA (development) workflow publishes it: gh run list --workflow ota-development.yml"

## Website

deploy-web: ## Build remoteharness.app and run it on its server behind Traefik (REMOTE_HARNESS_WEB_SSH=user@host)
	pnpm --filter @remote-harness/web run deploy

## Connection relay

deploy-relay: ## Build us.relay.remoteharness.app on the site's server behind Traefik (REMOTE_HARNESS_WEB_SSH=user@host)
	pnpm --filter @remote-harness/relay run deploy

deploy-relay-br: ## Deploy br.relay.remoteharness.app to Fly.io (gru); needs `fly auth login`
	cd apps/relay && fly deploy --config fly.toml

## Push relay

deploy-push-relay: ## Deploy the push relay Cloud Function (PROJECT=<firebase project id>; needs `firebase login`)
	@test -n "$(PROJECT)" || { echo "✗ set PROJECT=<firebase project id>"; exit 1; }
	npx -y firebase-tools@15 deploy --only functions:push-relay --project "$(PROJECT)"
