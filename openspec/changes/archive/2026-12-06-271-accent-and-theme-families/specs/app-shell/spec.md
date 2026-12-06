## MODIFIED Requirements

### Requirement: Theme preference
The app SHALL keep a theme family on the device (`remoteHarness`, `catppuccin` or `dracula`; `remoteHarness` by default), and the phone's light or dark appearance SHALL pick the family's half: Remote Harness is Dark in dark mode and Light in light mode, Catppuccin is Catppuccin Mocha and Catppuccin Latte, Dracula is Dracula and Light. The app MUST NOT offer a way to force dark or light. A choice saved by an earlier version SHALL be read once as its family: System, Dark and Light as Remote Harness, Catppuccin Mocha and Catppuccin Latte as Catppuccin, Dracula as Dracula. Settings SHALL offer the choice as a single row naming the family ("Theme · Catppuccin") with the half on screen under it ("Mocha now · follows the system"), that opens a modal with a scrollable list of the three families, each row showing a fixed-size preview swatch with both halves side by side, the family's name, the names of its two halves ("Mocha · Latte") and a check mark on the selected family. Tapping a row SHALL apply that family immediately while the modal stays open, so the live preview can be compared against the others, and a "Done" action SHALL close it. Changing the family or the system appearance SHALL re-render every screen without restarting the app. The status bar style, the action sheet appearance, the markdown color scheme and the terminal theme SHALL follow the resolved half, and the app MUST leave the native color scheme to the phone, so alerts and the keyboard always follow the system. Family names and the halves' names SHALL be translated (pt-BR, en-US, es-ES).

#### Scenario: System follows the phone
- **WHEN** the family is Remote Harness and the phone switches to light mode
- **THEN** the app renders the Light theme at once, and Dark when the phone goes back to dark mode

#### Scenario: Only dark available
- **WHEN** a user who picked the Dark theme in an earlier version switches the phone to light mode
- **THEN** the app turns to the Light theme: no choice keeps a dark theme in light mode any more

#### Scenario: Catppuccin halves
- **WHEN** the family is Catppuccin and the phone is in dark mode
- **THEN** the app renders Catppuccin Mocha, and Catppuccin Latte once the phone switches to light mode

#### Scenario: Picking Dracula
- **WHEN** the phone is in dark mode and the user opens the Theme row and taps the Dracula row in the list
- **THEN** every open screen, the terminal and the sheets switch to the Dracula palette, the choice is restored on the next launch, and system alerts keep following the phone

#### Scenario: Live switch
- **WHEN** the resolved theme changes while a conversation and its terminal are open
- **THEN** both re-render with the new palette, including the xterm.js colors, without reopening them

#### Scenario: Comparing themes before closing
- **WHEN** the user taps Catppuccin and then Dracula inside the open theme list without tapping Done
- **THEN** the app renders Catppuccin and then Dracula in turn, and the check mark follows the last tapped row

#### Scenario: Theme row label
- **WHEN** the family is Catppuccin and the phone is in dark mode
- **THEN** the Appearance card's Theme row reads "Theme · Catppuccin" with "Mocha now · follows the system" under it

#### Scenario: Choice saved by an earlier version
- **WHEN** an earlier version saved the Dark theme and the app starts with the phone in light mode
- **THEN** the family is Remote Harness and the app renders the Light theme

### Requirement: App icon follows the theme
The app SHALL offer one alternate app icon per theme (Dark, Light, Dracula, Catppuccin Mocha, Catppuccin Latte — the same flat, glow-free artwork as "App icon"), selectable independently of the in-app theme through a device-only preference: **Original** (default; the default icon, whatever the theme), **Match theme** (the home-screen icon follows the theme family the user picked in Appearance and switches when that choice changes: Remote Harness keeps the original icon, which has its own light, dark and tinted variants, Catppuccin gives the Catppuccin Mocha icon and Dracula the Dracula icon, so the phone's light/dark switch never changes the icon nor shows the icon alert), or one specific theme's icon (**Custom**). Settings → App icon SHALL show an App icon row naming the current choice, opening a modal with a scrollable list of every choice (Match theme first, then Original and one per theme), each row showing a preview of the icon it applies and a check mark on the selected one; "Match theme"'s row previews the icon the picked family gives it (the original one with Remote Harness) and says that it follows the theme picked in Appearance. On iOS the icon SHALL change as soon as the preference or the picked theme changes (the OS shows its own confirmation alert on every change, so the app MUST NOT change it on a timer or any other repeated trigger). The app MUST NOT change the icon before both the saved theme and the saved app icon preference have been read at launch, and MUST NOT ask again for the icon it already asked for in the same launch; opening the app with an unchanged preference and theme MUST NOT change the icon. On Android the change SHALL be deferred until the user leaves the app on purpose (Home or Recents), since switching the active launcher activity removes the app's task: a permission dialog, the camera, a picker or a link the app opens MUST NOT apply it, nor turning the screen off. Whichever icon is active, the app SHALL keep opening every `remoteharness://` and `claude-remote://` link (pairing QR codes, notification taps). Devices that do not support alternate icons SHALL keep the default icon regardless of the preference.

#### Scenario: Default behavior
- **WHEN** the app is installed and the user has not changed Settings → App icon
- **THEN** the preference is "Original" and the home-screen icon is the default icon, in its light, dark or tinted variant

#### Scenario: System appearance switches
- **WHEN** the preference is "Match theme" and the iPhone switches from light to dark, whatever the family
- **THEN** the app icon does not change and iOS shows no icon alert

#### Scenario: Switching theme with Match theme
- **WHEN** the preference is "Match theme" and the user switches the app's theme to Catppuccin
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
