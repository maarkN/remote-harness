## MODIFIED Requirements

### Requirement: Manual entry
The app SHALL accept a pasted pairing link (the one `remote-harness pair` prints) with the same pairing, for simulators and phones without a camera. The link field SHALL use the URL keyboard without autocapitalization or autocorrection, carry an accessibility label, connect with the keyboard's Go key and sit next to a **Paste** button that fills it from the clipboard; **Connect** SHALL stay disabled while the field is empty. Texts in pt-BR, en-US and es-ES.

#### Scenario: No camera
- **WHEN** the user denies camera permission
- **THEN** a field to paste the pairing link is offered

#### Scenario: Paste and go
- **WHEN** the user copied the link `remote-harness pair` printed, taps Paste and then Go on the keyboard
- **THEN** the field holds the link and the pairing starts, without typing it

#### Scenario: Empty field
- **WHEN** the link field is empty
- **THEN** Connect is disabled

## ADDED Requirements

### Requirement: Confirmation code entry
The confirmation step SHALL keep only digits in its field (at most six, shown as `123 456`) and enable **Pair** only once all six are there; the sixth digit — typed, pasted or filled in from a message — SHALL send the code by itself. A wrong code keeps the step open, and completing the six digits again sends the new code.

#### Scenario: Sixth digit
- **WHEN** the user types the sixth digit of the code the computer shows
- **THEN** the app sends it without a tap on Pair

#### Scenario: Incomplete code
- **WHEN** the field holds five digits
- **THEN** Pair is disabled and nothing is sent

### Requirement: Rejected pairing banner
When the active computer refuses this phone (the connection ends unauthorized: its pairing was removed there), the connection banner SHALL say "This phone was removed from <computer>." followed by **Pair Again**, and the whole banner SHALL be a button (at least 44 points tall) that opens the pairing screen. Texts in pt-BR, en-US and es-ES.

#### Scenario: Removed on the computer
- **WHEN** the computer ran `remote-harness devices revoke` for this phone while the app was closed, and the app reconnects
- **THEN** the banner reads "This phone was removed from <computer>. Pair Again", and tapping it opens Pair
