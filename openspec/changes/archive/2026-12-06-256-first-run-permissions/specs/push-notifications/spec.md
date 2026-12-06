## MODIFIED Requirements

### Requirement: Device registration
The app SHALL obtain the FCM token and send `device.register` once notification permission is granted; the daemon MUST store only tokens received over authenticated connections, keep at most one registration per paired device (the latest), and drop the registrations of devices that are revoked or no longer paired. A registration MAY say `turnActions: true`: that app build draws turn pushes itself on Android (see Turn notification actions); the daemon stores the flag with the token. A registration MAY say `widgets: true`: that app build has widgets fed by the widget refresh push; the daemon stores the flag with the token.

The app MUST NOT show the system notification prompt when it connects or reconnects: a permission already granted SHALL be registered on each connection without asking, and one never asked SHALL wait for the user. It SHALL ask only from: the **Notifications** step, shown right after the device name step of pairing when this phone has never been asked, push is on for this phone and the build has push (a screen saying notifications arrive when a session finishes a turn or needs the user, never with the conversation, with **Continue**, which shows the system prompt and then opens the session list, and **Not Now** at the leading edge of its bar, which opens the session list without asking); **Request Access…** in Settings → Notifications or Settings → Permissions; and turning the `Push notifications` toggle on. A permission granted from any of them SHALL register at once, without reconnecting. The offline demo MUST NOT ask.

#### Scenario: Token refreshed
- **WHEN** FCM refreshes the token
- **THEN** the app sends the new token and the daemon replaces that device's old one

#### Scenario: Ten devices
- **WHEN** ten paired devices each register their token
- **THEN** all ten receive pushes

#### Scenario: Revoked device
- **WHEN** a device is revoked
- **THEN** its push registration is removed and it receives no further pushes

#### Scenario: Build with widgets
- **WHEN** an app build with widgets registers with `widgets: true`
- **THEN** the daemon keeps the flag and sends that phone widget refresh pushes

#### Scenario: Connecting never asks
- **WHEN** a phone that was never asked for notifications connects to its computer
- **THEN** no system prompt appears and the phone does not register until the user asks for notifications

#### Scenario: Notifications step after pairing
- **WHEN** the user saves or skips the device name on a phone never asked for notifications, with push on for this phone
- **THEN** the Notifications step explains what arrives, and Continue shows the system prompt and then opens the session list

#### Scenario: Not now
- **WHEN** the user taps Not Now on the Notifications step
- **THEN** the session list opens with no system prompt, and Settings → Notifications says notifications were not asked yet with Request Access…

#### Scenario: Already allowed
- **WHEN** a phone whose notifications are already allowed pairs or connects
- **THEN** no Notifications step is shown and the phone registers its token

### Requirement: Push visibility and test
The daemon SHALL report its push mode (`firebase`, `relay` or `off`) in `auth.ok`, and `remote-harness doctor` and `remote-harness push status` SHALL print it with the number of registered phones. The app SHALL show, in the Notifications card of Settings, a `Push notifications` toggle for this phone (on by default, kept on the device, with the hint that only this phone is notified and never with the conversation). While it is on, the card SHALL show the daemon's mode, this phone's state (permission — allowed, not allowed or not asked yet —, registration, relay grant), what is missing when push cannot work (with **Request Access…**, which shows the system prompt, when notifications were never asked, and **Open Settings** when they are not allowed), and a "Send test notification" button. Turning it off SHALL send `device.unregister` with the phone's token, after which the daemon MUST drop that token from its registry, and the app MUST NOT register again (nor on token refresh) until the toggle is on. A test (`push.test`) MUST go only to the requesting phone, even with the app in the foreground, carry no session content, and answer `sent`, `off`, `unregistered` or `failed`. `remote-harness push test` SHALL send a test to every registered phone. All texts MUST be translated.

#### Scenario: Test from the app
- **WHEN** the user taps "Send test notification" with push working
- **THEN** a test notification appears on that phone and the card says it was sent

#### Scenario: Permission denied
- **WHEN** notifications are denied for the app
- **THEN** the card says so and offers to open the system settings

#### Scenario: Build without relay
- **WHEN** the daemon is in relay mode and the app build has no relay
- **THEN** the card says the computer needs a Firebase service account

#### Scenario: Older daemon
- **WHEN** the daemon does not report a push mode
- **THEN** the mode is shown as unknown and the test button is hidden

#### Scenario: Push off on this phone
- **WHEN** the user turns `Push notifications` off
- **THEN** the app sends `device.unregister`, the daemon no longer counts or targets that phone, and the status and test controls are hidden until the toggle is on again

#### Scenario: Never asked
- **WHEN** the card is shown on a phone never asked for notifications
- **THEN** it says notifications were not asked yet and Request Access… shows the system prompt, after which the phone registers
