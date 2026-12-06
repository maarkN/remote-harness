## MODIFIED Requirements

### Requirement: Computers settings
Settings → Computers SHALL list the paired computers with their name and the active one marked, rename one (an alias kept on this device) and forget one after a confirmation, which deletes its keys and alias and, for the active computer, its drafts; when it is the last computer, the confirmation SHALL say that the drafts and recent commands on this phone are deleted too, since they go with it; forgetting the last computer SHALL open the pairing screen.

#### Scenario: Forget the laptop
- **WHEN** the user forgets the laptop while the desktop is active
- **THEN** the laptop disappears and the desktop stays connected

#### Scenario: Forget the last computer
- **WHEN** the user taps Forget on the only paired computer
- **THEN** the confirmation says that this phone's drafts and recent commands are deleted too, before anything is deleted
