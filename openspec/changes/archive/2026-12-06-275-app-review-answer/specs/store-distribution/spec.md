## MODIFIED Requirements

### Requirement: Store review access
The repository SHALL keep, at `apps/mobile/store/app-access.md`, the instructions given to store reviewers in the "App access" declaration: the app has no accounts, and every feature can be reviewed with **Try the demo** on the pairing screen, without a computer, credentials or network. The declaration in the store consoles SHALL be copied from that file. The App Store's App Review notes SHALL be kept at `apps/mobile/store/app-review-notes.md`: the answer to App Review's *Guideline 2.1 - Information Needed* request (a screen recording from launch on a physical device, the app's purpose and audience, setup and access, the external services, regional differences, and regulated or third-party material) followed by the recording's shot list. Its notes text MUST fit App Store Connect's 4,000-character Notes field with room for the values that replace its placeholders, so it SHALL have at most 3,900 characters as written; every UI label the file quotes MUST be an en-US text of the app or a demo session title. A test SHALL check both.

#### Scenario: Reviewer opens the app
- **WHEN** a reviewer follows the App access instructions
- **THEN** they reach the session list through **Try the demo** without any sign-in

#### Scenario: A quoted label is renamed
- **WHEN** an en-US text that the App Review notes quote changes, as "Leave demo" became "Leave Demo"
- **THEN** the notes test fails until the notes quote the new text

#### Scenario: Notes fit the field
- **WHEN** the notes text grows past 3,900 characters
- **THEN** the notes test fails
