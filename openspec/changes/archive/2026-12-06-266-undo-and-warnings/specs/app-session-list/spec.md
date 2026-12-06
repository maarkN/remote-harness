## MODIFIED Requirements

### Requirement: Pinned and hidden sessions
Pinned sessions SHALL appear first in the list, in the chosen order among themselves; hidden sessions SHALL leave the list until they become live again (controllable and not ended), which also clears the hidden flag. Both are stored on the device. While some session is hidden, the filter chips (in the header row and the filters sheet) SHALL offer **Hidden** with their count, listing only the hidden sessions; there a hidden session offers **Show in list** (menu, action sheet, swipe and screen reader action) instead of Hide, which clears the flag and says "Back in the list". Hiding a session (a full swipe, the Hide button or Hide from list in the action sheet) SHALL show "Session hidden" with **Undo** at the bottom of the list for 5 seconds, announced to screen readers; Undo SHALL bring the session back where it was. Hiding another session replaces the bar with the newer one.

#### Scenario: Pin
- **WHEN** the user pins an idle session while the list is sorted by recency
- **THEN** it moves to the top and stays there after relaunching the app

#### Scenario: Hidden session resumed on the computer
- **WHEN** a hidden ended session becomes controllable again
- **THEN** it reappears in the list

#### Scenario: Undo a hide
- **WHEN** the user hides a read-only session with a full swipe and taps Undo within 5 seconds
- **THEN** the session is back in the list and stays there after relaunching the app

#### Scenario: Undo expires
- **WHEN** the user hides a session and does nothing for 5 seconds
- **THEN** the bar goes away and the session stays hidden

#### Scenario: Bring back a hidden session
- **WHEN** the user opens Filters, taps Hidden (1) and picks Show in list on the hidden session
- **THEN** the session is back in the list once the filter is off, and the Hidden chip goes away
