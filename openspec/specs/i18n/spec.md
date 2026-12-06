# i18n Specification

## Purpose
Shows the CLI, the setup, push notifications and the app in pt-BR, en-US or es-ES, with the language chosen in the setup (computer side) and the device language (app).

## Requirements

### Requirement: Supported languages
The daemon, the CLI, `install.sh` and the app SHALL show every user-facing text in `pt-BR`, `en-US` or `es-ES`, from catalogs that MUST have the same keys. `en-US` SHALL be the fallback.

#### Scenario: Catalog parity
- **WHEN** a key exists in one catalog
- **THEN** it exists in the other two (typecheck and tests fail otherwise)

#### Scenario: Unknown system language
- **WHEN** the system or device language is `fr-FR`
- **THEN** texts are shown in `en-US`

### Requirement: Language choice in the setup
`remote-harness setup` SHALL ask the language as its first question, defaulting to the saved language or the system one, and MUST save the choice as `language` in `config.json`, keeping the other keys.

#### Scenario: Choosing Spanish
- **WHEN** the user picks `Español` in the first question
- **THEN** the rest of the setup is in Spanish and `config.json` has `"language": "es-ES"`

#### Scenario: Non-interactive
- **WHEN** the setup runs with `--yes`
- **THEN** it uses `--lang`, else the saved language, else the system one, without asking

### Requirement: Daemon language
CLI commands and push notifications SHALL use the `language` from `config.json`, or the system language when it is absent. Push texts MUST NOT include session content in any language.

#### Scenario: Push in English
- **WHEN** `language` is `en-US` and a session needs permission
- **THEN** the notification text is in English and contains only the profile and the event

### Requirement: App language
The app SHALL show its texts in the language of a preference kept on the device: **Same as the phone** (the default) or one of `pt-BR`, `en-US`, `es-ES`. With "Same as the phone" the app SHALL follow the device language: `pt-*` → `pt-BR`, `es-*` → `es-ES`, otherwise `en-US`, picking up a device language changed while the app was in the background. An explicit language SHALL be used whatever the device language is. Changing the preference SHALL apply at once to every open screen, header title, sheet and menu, without restarting the app, and the choice SHALL be restored on the next launch before the first screen is drawn. A failed request SHALL be explained in the app's language: every error code of the protocol SHALL have a translated message in the three catalogs, and the app MUST NOT show the daemon's own message (which is in English) for a known code. Texts that come from the computer (push notifications, CLI hints, the setup) SHALL keep the daemon's language, and the voice transcription language SHALL keep its own setting, whose "Same as the app" option follows the app's language.

The first launch MUST NOT ask for a language: it SHALL open on the pairing screen in the language "Same as the phone" resolves to (an explicit language saved earlier on the device still wins).

Settings → App SHALL offer the options in a **Language** card, applied at once and persisted, with an **Open Settings** button that opens the phone's settings for the app, where the system can set a language for the app alone that "Same as the phone" then follows. No text SHALL point to a place in the app that does not exist.

#### Scenario: iPhone in Spanish
- **WHEN** the iPhone language is `es-MX` and the preference is "Same as the phone"
- **THEN** the app is shown in `es-ES`

#### Scenario: Explicit language over the device one
- **WHEN** the iPhone language is `es-MX` and the user picks `English (US)` in Settings → App → Language
- **THEN** every open screen switches to English at once and the app opens in English after a relaunch

#### Scenario: Back to the phone's language
- **WHEN** the preference is `English (US)` on a phone in Portuguese and the user picks "Same as the phone"
- **THEN** the app switches to `pt-BR`

#### Scenario: Known error code
- **WHEN** a request fails with `not_controllable` (or any other code of the protocol) while the app is in pt-BR
- **THEN** the app shows the Portuguese message for that code, not the daemon's English text

#### Scenario: First launch
- **WHEN** the app is opened for the first time with no computer paired on a phone in Spanish
- **THEN** the pairing screen opens at once, in Spanish, with no language step

#### Scenario: Preview on the step
- **WHEN** the user taps `Español` in the Language card of Settings → App on a phone in English
- **THEN** the card and every open screen switch to Spanish at once, with no Continue to tap

#### Scenario: Existing user
- **WHEN** the app is updated on a phone that already has a paired computer
- **THEN** the session list opens as before

#### Scenario: Per-app language from the phone's settings
- **WHEN** the user taps Open Settings in the Language card, sets Remote Harness to Portuguese in the phone's settings and comes back, with the preference "Same as the phone"
- **THEN** the app is shown in `pt-BR`

#### Scenario: Unknown device language
- **WHEN** the device language is `fr-FR` and the preference is "Same as the phone"
- **THEN** texts are shown in `en-US`

### Requirement: Copy style
The app's en-US texts SHALL use title-style capitalization for buttons, menu items, navigation, sheet and card titles, in-app notice titles and keyboard shortcut titles ("Close Session", "Run Command…", "New Session", "Check for Updates"), and sentence case for labels, switch titles, hints and body text; alert titles that are full questions stay in sentence case. The daemon's notification titles SHALL use title-style capitalization without ending punctuation ("Permission Pending", "Session Finished"). pt-BR and es-ES follow their own capitalization rules. A failure SHALL be titled by what failed ("Couldn't Change Notifications", "Couldn't Resume the Session"), never a generic "That didn't work", and its message SHALL say why or how to fix it; an error that is not one of the protocol's codes SHALL read a translated "Something went wrong. Try again." instead of its raw English message. A screen that needs a newer computer SHALL say to update Remote Harness on it, with the command. Bodies SHALL describe the effect for the user, not the mechanism behind it.

#### Scenario: Menu item
- **WHEN** the session menu opens in English
- **THEN** it reads "Run Command…", "View Terminal" and "Close Session"

#### Scenario: Notification title
- **WHEN** a permission push arrives on a phone set to English
- **THEN** its title reads "Permission Pending"

#### Scenario: Library error
- **WHEN** an action fails with an error raised by a library rather than the computer
- **THEN** the app shows "Something went wrong. Try again." in the phone's language, not the library's message

### Requirement: Other platforms in the copy
A text the app can show on iOS or iPadOS MUST NOT name another mobile platform or app store (Android, Google Play, Play Store, Google Assistant), in any of the three languages: App Review guideline 2.3.10 forbids "names, icons, or imagery of other mobile platforms or alternative app marketplaces in your app or metadata". A text that only Android shows MAY name them, and SHALL be listed as Android-only next to the catalog test that enforces this. Where a text differs per platform, the app SHALL keep one key per platform and pick it with the running platform, instead of one text that names both. The Keyboard shortcuts sheet SHALL read "With a hardware keyboard." on iOS and iPadOS, and add that Ctrl stands for ⌘ only on Android.

#### Scenario: Shortcuts sheet on iPad
- **WHEN** the user opens the Keyboard shortcuts sheet on an iPad in English
- **THEN** its hint reads "With a hardware keyboard." and does not mention Android

#### Scenario: Shortcuts sheet on Android
- **WHEN** the user opens the Keyboard shortcuts sheet on an Android tablet in English
- **THEN** its hint reads "With a hardware keyboard. Ctrl stands for ⌘."

#### Scenario: A new text names Android
- **WHEN** a catalog text that is not listed as Android-only names Android, Google Play or Google Assistant
- **THEN** the catalog test fails
