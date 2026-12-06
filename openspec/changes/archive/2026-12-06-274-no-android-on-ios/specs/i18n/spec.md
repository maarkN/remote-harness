## ADDED Requirements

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
