# app-computers Specification

## Purpose
Several paired computers in one app, how the app reaches the active one (direct or through the connection relay) and how the user manages computers and the devices paired with them.

## Requirements

### Requirement: Computer list
The app SHALL keep every paired computer (daemon ID, daemon key, this device's key pair for it, direct addresses, home relay, relay list and alias) and which one is active, with one connection at a time to the active computer. Pairing a new computer SHALL add it and make it active; pairing a computer that is already in the list (same daemon ID) SHALL replace its entry.

#### Scenario: Second computer
- **WHEN** the user pairs a desktop while a laptop is already paired
- **THEN** both are listed, the desktop is active and the laptop keeps its keys

### Requirement: Computer switcher
The machine line at the top of the session list SHALL open a switcher with the paired computers (name, active one marked) and "Add a computer" (the pairing screen); picking a computer SHALL close the current connection and connect to it, and the session list SHALL show only that computer's sessions. Data fetched from a computer (models, provider info, recent projects, folders, checkout details, commands and file suggestions) SHALL be kept per computer, so none of the previous computer's data shows after a switch.

#### Scenario: Switch
- **WHEN** the user picks the desktop in the switcher
- **THEN** the app disconnects from the laptop, connects to the desktop and lists the desktop's sessions

#### Scenario: No models of the previous computer
- **WHEN** the user opened New session on the laptop, switches to the desktop within ten seconds and opens New session again
- **THEN** the projects and models shown are the desktop's (or loading), never the laptop's

### Requirement: Path selection
For the active computer the app SHALL try its direct addresses first (a short timeout each), then its home relay and then the other relays in its list, by daemon ID, except that after a connection drops it SHALL start with the address or relay that last completed `auth` and then try the others in that order; a relay that answers 4004 SHALL be followed by the next relay. While connected through a relay it SHALL probe the direct addresses every 30 s and when the app returns to the foreground, and move to a direct connection that completes the handshake and `auth`, re-subscribing from the last cursors so no conversation state is lost. `daemon.paths` SHALL update the saved addresses, home relay and relay list. The connection state SHALL show whether the direct path or the relay is in use. While connected, when nothing has been received for 30 s the app SHALL send `ping`; when no reply arrives within 10 s it SHALL drop that connection at once (without waiting for a close handshake), fail its pending requests as disconnected and reconnect, without reporting the heartbeat as a request error. From the moment a socket opens, the Noise handshake and the `auth` request SHALL complete within 10 s: an attempt still authenticating then SHALL be dropped the same way (closed at once, pending requests failed as disconnected, not reported as a request error) and retried with the usual backoff. When the app returns to the foreground, or the user taps Try again, while a connection is still authenticating, the app SHALL drop that attempt and start a new one at once. An `auth.ok` that does not validate against the protocol schemas SHALL end the attempt with a visible error (the connection closed, no automatic retry, the banner saying the app and the computer run incompatible versions) instead of leaving it authenticating; the same banner text SHALL show when the daemon refuses the app's protocol version.

#### Scenario: Away from home
- **WHEN** no direct address answers
- **THEN** the app connects through the home relay and shows "via relay"

#### Scenario: Back home
- **WHEN** the app is on the relay and a direct address answers the probe
- **THEN** it moves to the direct connection and the open conversation keeps its entries

#### Scenario: Home relay moved
- **WHEN** the saved home relay answers 4004 for the daemon
- **THEN** the app tries the other relays and connects where the daemon is

#### Scenario: Quiet session on the relay
- **WHEN** the app is connected through the relay and no message arrives for 30 s
- **THEN** it sends `ping`, the `pong` crosses the channel, and the relay does not close the channel as idle after 10 minutes

#### Scenario: Half-open connection
- **WHEN** a NAT drops the connection silently and the `ping` gets no reply within 10 s
- **THEN** the app closes that socket and reconnects without waiting for the operating system

#### Scenario: Reconnect away from home
- **WHEN** the app was connected through the relay and the connection drops
- **THEN** the next attempt goes to that relay first instead of waiting on each direct address

#### Scenario: Handshake reply lost
- **WHEN** the socket opens and the daemon's handshake reply never arrives
- **THEN** after 10 s the app closes that socket, shows "reconnecting…" and connects again with the usual backoff

#### Scenario: `auth` never answered
- **WHEN** the handshake completes but the reply to `auth` never arrives
- **THEN** after 10 s from the socket opening the app drops the attempt and reconnects, and no request error is recorded for `auth`

#### Scenario: Back in the foreground while authenticating
- **WHEN** the app returns to the foreground and the connection is still authenticating
- **THEN** the app drops that attempt and opens a new connection at once instead of waiting

#### Scenario: `auth.ok` that does not validate
- **WHEN** the daemon answers `auth` with an `auth.ok` the app's schemas reject
- **THEN** the app closes the connection, does not retry, and the banner says the app and the computer run incompatible versions

### Requirement: Devices settings
Settings → Devices SHALL list the devices paired with the active computer (name, platform, last seen, this device marked), offer "Add device", which asks for `pairing.create` and shows the code as a QR and a link with its expiry and then, from `pairing.progress`, the confirmation code to type on the other device once it scans the QR, that it paired (refreshing the list) or that wrong codes burned the QR, "Rename" on each device (this one and the others), which opens a sheet with the current name to edit and sends `devices.rename`, and "Revoke" on each device after a confirmation. When this device is revoked (close code 4007), the app SHALL forget that computer and say so without an alert: a card on the pairing screen naming the computer when no computer is left (it goes away once the user pairs or dismisses it), the transient status otherwise.

#### Scenario: Add a tablet from the phone
- **WHEN** the user taps "Add device" on the phone and scans the QR with the tablet
- **THEN** the tablet pairs and appears in the phone's list

#### Scenario: Revoked elsewhere
- **WHEN** the tablet is revoked from the phone
- **THEN** the tablet forgets that computer and shows that it was removed

#### Scenario: Revoked from the only computer
- **WHEN** the tablet is paired with one computer only and the phone revokes it
- **THEN** the tablet opens the pairing screen with a card saying it was removed from that computer, and no alert appears

#### Scenario: Rename the tablet
- **WHEN** the user renames the tablet's row to "Kitchen iPad" from the phone
- **THEN** the list shows "Kitchen iPad" at once and the computer's `devices list` too

#### Scenario: Code for the tablet
- **WHEN** the tablet scans the QR shown on the phone
- **THEN** the phone's sheet shows "A device is pairing: enter this code on it" with the six digits, and once the tablet pairs the sheet says so and the list shows the tablet

### Requirement: Computers settings
Settings → Computers SHALL list the paired computers with their name and the active one marked, rename one (an alias kept on this device) and forget one after a confirmation, which deletes its keys and alias and, for the active computer, its drafts; when it is the last computer, the confirmation SHALL say that the drafts and recent commands on this phone are deleted too, since they go with it; forgetting the last computer SHALL open the pairing screen.

#### Scenario: Forget the laptop
- **WHEN** the user forgets the laptop while the desktop is active
- **THEN** the laptop disappears and the desktop stays connected

#### Scenario: Forget the last computer
- **WHEN** the user taps Forget on the only paired computer
- **THEN** the confirmation says that this phone's drafts and recent commands are deleted too, before anything is deleted
