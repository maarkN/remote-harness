## MODIFIED Requirements

### Requirement: Authenticated connection
When starting with paired credentials, the app SHALL connect to the daemon and send `auth` as the first message; without credentials, it MUST open the pairing screen at once, with no step before it.

#### Scenario: Not paired
- **WHEN** the app opens for the first time
- **THEN** the pairing screen is shown at once, in the language "Same as the phone" resolves to

#### Scenario: Not paired, language already chosen
- **WHEN** the app opens with no computer paired and a language saved on the device
- **THEN** the pairing screen is shown at once, in the saved language
