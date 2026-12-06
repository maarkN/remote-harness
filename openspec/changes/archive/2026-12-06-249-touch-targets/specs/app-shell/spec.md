## ADDED Requirements

### Requirement: Touch targets and spacing

Every control the app draws SHALL take touches over at least 28 × 28 pt, with extra touch area where the visual must stay small. The buttons that answer the agent (permission, waiting strip, plan, question and handover cards) MUST be at least 44 pt tall with 12 pt between them; filter chips MUST be at least 36 pt tall with 8 pt between them; and the actions in a session's navigation bar MUST be 12 pt apart.

#### Scenario: Permission mode pill
- **WHEN** a session is open and the user taps just above or below the permission mode pill
- **THEN** the mode sheet opens, because the pill is at least 28 pt tall and its touch area extends past it

#### Scenario: Answering a permission
- **WHEN** a permission card shows Deny, Always and Allow
- **THEN** each button is at least 44 pt tall and 12 pt from the next one

#### Scenario: Removing a photo
- **WHEN** a photo is attached to the prompt
- **THEN** its remove button takes touches over at least 28 × 28 pt without covering the next photo's button

#### Scenario: Filter chips
- **WHEN** the session list shows its filter chips
- **THEN** each chip is at least 36 pt tall and 8 pt from the next one

#### Scenario: Header actions and title
- **WHEN** a session with a long title is open on an iPhone
- **THEN** the mute, terminal and more buttons are 12 pt apart and the title ends 12 pt or more before the first of them
