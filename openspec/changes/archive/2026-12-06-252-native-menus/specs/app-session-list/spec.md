## MODIFIED Requirements

### Requirement: Swipe actions and action sheet
Each session row SHALL support swipe actions: swipe left reveals **More** and **Close** (danger; **Hide** for read-only sessions); swipe right reveals **Mute** / **Unmute** (accent) and **Pin** / **Unpin**. The row SHALL follow the finger and MAY be dragged past the revealed buttons. A swipe that is released before the full-swipe distance SHALL only reveal the buttons (or close the row again) and never run an action, also while the row animates open or closed. The full-swipe distance SHALL be half the row's width and never less than the revealed buttons plus 24 pt, so a row resting open never reaches it. Releasing the finger past that distance SHALL run the outermost action of that side (Mute / Unmute on the right swipe, Close or Hide on the left swipe) and close the row; while the drag is past the distance, the outermost action SHALL stretch to fill the space. The phone SHALL vibrate when the drag crosses the full-swipe distance (and lightly when it goes back under it), before the finger is lifted. Only one row MAY be open at a time, and tapping elsewhere or scrolling closes it. **More** and, on Android, a long press SHALL open the session's action sheet; on iOS a long press (or a secondary click with a trackpad) SHALL show the native context menu with the same items: Resume (read-only), Mute / Unmute, Pin to top / Unpin, Follow / Stop following the live status (when the daemon can follow), Copy folder path, Hide from list (read-only), and the destructive ones last, marked destructive: Close session (controllable), Clean up worktree (when the session's folder is a worktree, with its path and change count). Close SHALL open a confirmation sheet that explains the graceful sequence, warns more strongly when the session is running or waiting, and offers the worktree cleanup with its outcomes; "Discard" requires a second confirmation. The session screen's More options menu SHALL also offer Close session.

#### Scenario: Swipe to close
- **WHEN** the user drags a running session to the left past half the row's width and lifts the finger
- **THEN** the phone vibrates as the drag crosses the distance, and on release the close confirmation opens with the stronger warning

#### Scenario: Short swipe only reveals the buttons
- **WHEN** the user drags a row about 80 pt to the right, or flicks it, and lifts the finger
- **THEN** the row springs open showing Mute and Pin, and the session is not muted

#### Scenario: Short swipe on a read-only session
- **WHEN** the user drags a read-only session a short way to the left and lifts the finger
- **THEN** the row springs open showing More and Hide, and the session stays in the list

#### Scenario: Back under the distance before releasing
- **WHEN** the user drags past the full-swipe distance, moves back under it and lifts the finger
- **THEN** no action runs and the row rests open with its buttons

#### Scenario: Swipe to mute
- **WHEN** the user swipes a row to the right and taps Mute
- **THEN** the session is muted (the row shows the muted glyph) and the row closes

#### Scenario: Read-only session
- **WHEN** the user long-presses a read-only session
- **THEN** the menu offers Resume and Hide from list instead of Close session

#### Scenario: Context menu on iOS
- **WHEN** the user touches and holds a live session on an iPhone, or secondary-clicks it with a trackpad on an iPad
- **THEN** the system context menu shows Mute, Pin to top, Copy folder path and, last and in red, Close session; a tap on the row still opens the session

#### Scenario: Close with a dirty worktree
- **WHEN** the user closes a session whose worktree has 2 modified files and 3 unpushed commits and ticks "Also delete the worktree"
- **THEN** the sheet shows both counts and offers "Commit & push, then delete", "Discard changes and delete…" (with a second confirmation) and "Keep the worktree, just close"
