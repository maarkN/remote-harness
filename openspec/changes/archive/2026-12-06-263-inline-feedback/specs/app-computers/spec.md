## MODIFIED Requirements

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
