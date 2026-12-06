## MODIFIED Requirements

### Requirement: App icon
The app SHALL have an icon with the Remote Harness mark (Cursor Signal: a terminal cursor block with the `>` prompt cut out of it and three signal arcs leaving it to the right) in the amber accent, in a 78 % box centered on the flat warm dark `#1C1A17`, with no gradient and no glow, generated from code by `apps/mobile/scripts/icons.mts` together with the splash image, the Android adaptive, themed and notification icons, the favicon and the Live Activity icon. Sizes under 24 px (notification, favicon, Live Activity, menu bar) SHALL use the bold weight of the mark. No asset MAY show the Claude spark or any other agent's symbol. The same script SHALL also generate one flat alternate app icon per theme — background and mark in that theme's colors — for "App icon follows the theme" below. On iOS the main icon and every alternate icon SHALL have a dark and a tinted variant besides the default one: dark, the mark in its accent on a transparent background (the system draws its dark background behind it); tinted, the mark in white on a transparent background (the system tints it); so iOS shows the same features in every appearance instead of deriving them from the whole square.

#### Scenario: iPhone home screen
- **WHEN** the app is installed
- **THEN** the icon shown is the amber Cursor Signal on the flat warm dark

#### Scenario: Android themed icon
- **WHEN** the launcher applies a themed (monochrome) icon
- **THEN** the bold mark is used as the monochrome layer inside the adaptive safe zone

#### Scenario: Regenerating
- **WHEN** a developer runs `pnpm --filter @remote-harness/mobile icons`
- **THEN** every asset in `apps/mobile/assets` (including the per-theme alternate icons) and the brand banner in `docs/brand` are rewritten from the same mark source

#### Scenario: Dark Home Screen
- **WHEN** the iPhone's Home Screen icons are set to Dark
- **THEN** the app icon shows the amber mark on the system's dark background, with no square of `#1C1A17` derived from the default icon

#### Scenario: Tinted Home Screen
- **WHEN** the Home Screen icons are tinted
- **THEN** the app icon shows the mark in the tint, from its own tinted variant, also with an alternate icon on

### Requirement: App icon follows the theme
The app SHALL offer one alternate app icon per theme (Dark, Light, Dracula, Catppuccin Mocha, Catppuccin Latte — the same flat, glow-free artwork as "App icon"), selectable independently of the in-app theme through a device-only preference: **Original** (default; the default icon, whatever the theme), **Match theme** (the home-screen icon follows the theme the user picked in Appearance and switches when that choice changes; with the theme set to System it keeps the original icon, so the phone's light/dark switch never changes the icon nor shows the icon alert), or one specific theme's icon (**Custom**). Settings → App icon SHALL show an App icon row naming the current choice, opening a modal with a scrollable list of every choice (Match theme first, then Original and one per theme), each row showing a preview of the icon it applies and a check mark on the selected one; "Match theme"'s row previews the icon the picked theme gives it (the original one with System) and says that it follows the theme picked in Appearance. On iOS the icon SHALL change as soon as the preference or the picked theme changes (the OS shows its own confirmation alert on every change, so the app MUST NOT change it on a timer or any other repeated trigger). The app MUST NOT change the icon before both the saved theme and the saved app icon preference have been read at launch, and MUST NOT ask again for the icon it already asked for in the same launch; opening the app with an unchanged preference and theme MUST NOT change the icon. On Android the change SHALL be deferred until the user leaves the app on purpose (Home or Recents), since switching the active launcher activity removes the app's task: a permission dialog, the camera, a picker or a link the app opens MUST NOT apply it, nor turning the screen off. Whichever icon is active, the app SHALL keep opening every `remoteharness://` and `claude-remote://` link (pairing QR codes, notification taps). Devices that do not support alternate icons SHALL keep the default icon regardless of the preference.

#### Scenario: Default behavior
- **WHEN** the app is installed and the user has not changed Settings → App icon
- **THEN** the preference is "Original" and the home-screen icon is the default icon, in its light, dark or tinted variant

#### Scenario: System appearance switches
- **WHEN** the theme is System, the preference is "Match theme" and the iPhone switches from light to dark
- **THEN** the app icon does not change and iOS shows no icon alert

#### Scenario: Switching theme with Match theme
- **WHEN** the preference is "Match theme" and the user switches the app's theme to Catppuccin Mocha
- **THEN** the home-screen icon becomes the Catppuccin Mocha icon (on iOS right away with the system confirmation; on Android once the user leaves the app)

#### Scenario: Original regardless of theme
- **WHEN** the preference is "Original" and the user switches themes
- **THEN** the home-screen icon stays the default Tether mark on the dark gradient

#### Scenario: Picking a specific icon
- **WHEN** the user opens the App icon row and taps the Dracula row in the list
- **THEN** the home-screen icon becomes the Dracula icon and stays that way even if the app's theme later changes

#### Scenario: Unsupported device
- **WHEN** the device does not support alternate app icons
- **THEN** Settings → App icon has no effect and the default icon keeps showing

#### Scenario: Opening the app with a custom icon
- **WHEN** the preference is "Dracula", the home-screen icon is already the Dracula icon and the user opens the app
- **THEN** the icon is not changed and iOS shows no icon alert, even while the saved preferences are still being read

#### Scenario: Permission prompt on the first launch (Android)
- **WHEN** the app is opened for the first time with "Match theme" and the pairing screen asks for the camera permission
- **THEN** the app stays open behind the system prompt and the icon is not changed; it changes once the user goes Home

#### Scenario: Deep link with an alternate icon (Android)
- **WHEN** the Dark icon is active and the user scans a pairing QR code or taps a `remoteharness://` link
- **THEN** the link opens the app on the matching screen

## ADDED Requirements

### Requirement: Launch screen
The iOS launch screen SHALL be a solid color nearly identical to the first screen's background, with no logo or other branding: the light theme's background (`#F3F3F1`) when the phone is in light mode and the dark theme's (`#0D0D0D`) in dark mode. Android keeps its splash with the mark (the system's splash screen API shows an icon anyway).

#### Scenario: Light mode launch
- **WHEN** the app is launched cold with the iPhone in light mode
- **THEN** the launch screen is plain `#F3F3F1`, with no mark, and the first screen appears without a dark flash

#### Scenario: Dark mode launch
- **WHEN** the app is launched cold with the iPhone in dark mode
- **THEN** the launch screen is plain `#0D0D0D`, with no mark
