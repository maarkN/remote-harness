## MODIFIED Requirements

### Requirement: Permissions screen
Settings SHALL offer a **Permissions** entry opening a screen with two sections, **On this phone** and **On this computer**. Each row SHALL show: a label, a status badge (**Allowed**, **Denied**, **Not asked**, **Limited** or **Not available**), one line on why the app or the computer needs it, and an action — **Request Access…** (triggers the system permission prompt) when `Not asked`, **Open Settings** (phone rows) or **Open on the computer** (computer rows) when `Denied`, and no action for `Allowed`, `Limited` or `Not available`. A row whose permission does not exist on the current platform MUST be hidden rather than shown as `Not available` (`Not available` is for a permission that exists on this platform but cannot be determined, not one that doesn't apply). All labels, reasons and actions MUST be translated.

#### Scenario: Mixed statuses
- **WHEN** Notifications is denied and Camera is allowed
- **THEN** Notifications shows "Denied" with "Open Settings", Camera shows "Allowed" with no action

#### Scenario: Not asked yet
- **WHEN** Microphone has never been requested
- **THEN** its row shows "Not asked" with a "Request Access…" action that triggers the system prompt

#### Scenario: Permission that doesn't exist here
- **WHEN** the screen is shown on Android
- **THEN** the Local network row (iOS only) is not shown at all

### Requirement: Phone permissions
The **On this phone** section SHALL report, from the already-integrated SDKs, without prompting: **Notifications** (`expo-notifications`), **Camera** (`expo-image-picker`), **Microphone + Speech recognition** (`expo-speech-recognition`, one combined row), and, iOS only, **Local network** (no direct query API exists; the row SHALL read `Allowed` when the app is currently connected to the daemon over a local network, `Not asked` otherwise — this is a heuristic, not an authoritative OS query). It MUST NOT show a Photos row nor ask for photo library access: photos are picked with the system picker, which needs none. Status mapping from each SDK's native result to this screen's status enum SHALL be pure functions, one per permission kind, each covered by Vitest tests independent of any native module. Tapping **Request Access…** SHALL call that permission's `request…Async` and refresh the row from its result (for Notifications, the same request as the push registration, so a granted permission registers at once); tapping **Open Settings** SHALL open the OS settings app.

#### Scenario: No Photos row
- **WHEN** the screen is shown on iOS or Android
- **THEN** there is no Photos row, and attaching a photo from the library still works through the system picker

#### Scenario: Limited photo access
- **WHEN** the user once gave the app limited photo library access on iOS
- **THEN** no Photos row is shown, and the system picker still offers every photo to attach

#### Scenario: Requesting notifications
- **WHEN** the user taps "Request Access…" on a "Not asked" Notifications row
- **THEN** the OS prompt appears and the row updates from its result without leaving the screen

#### Scenario: Local network while connected
- **WHEN** the phone is on iOS and currently connected to the daemon
- **THEN** the Local network row shows "Allowed"

## ADDED Requirements

### Requirement: Permission requests in context
The app SHALL ask for a phone permission only when the user starts what needs it, and MUST NOT label a custom button that opens a system permission prompt "Allow": the pairing screen's camera card SHALL say why the camera is needed ("Remote Harness uses the camera to scan the pairing QR code on your computer") with **Continue**, which shows the system prompt, and the rows of Settings → Permissions and Settings → Notifications SHALL use **Request Access…**. Every message saying a permission was denied SHALL come with an **Open Settings** button that opens the phone's settings for the app: the pairing camera card (with Paste the link beside it), the composer's camera, the problem report's camera and audio note, and voice recording. The iOS purpose strings SHALL be in the active voice and name what the app does with the access ("Remote Harness uses the camera to scan the pairing QR code on your computer and to take photos for your prompts"), translated to en, pt-BR and es. All texts MUST be translated.

#### Scenario: Camera card on the pairing screen
- **WHEN** the pairing screen opens on a phone never asked for the camera
- **THEN** the card explains the camera scans the pairing QR code and its button says Continue, which shows the system prompt

#### Scenario: Camera denied on the pairing screen
- **WHEN** camera access was denied and the system cannot ask again
- **THEN** the card says camera access is off and offers Open Settings and Paste the link

#### Scenario: Camera denied in the composer
- **WHEN** the user picks Take photo in the composer with camera access denied
- **THEN** an alert says camera access is off with Open Settings, which opens the app's settings, and Cancel

#### Scenario: Microphone denied while dictating
- **WHEN** the user starts a voice message with microphone or speech recognition access denied
- **THEN** the message says recording is unavailable and offers Open Settings beside Cancel
