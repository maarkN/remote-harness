## MODIFIED Requirements

### Requirement: Managing schedules from the app
Settings → Sessions SHALL have **Scheduled prompts**, listing each schedule with its title, when it runs (in words: "Every weekday at 09:00", "Once on 2 Nov at 14:30"), its target (the session's title, or "New session · <folder>"), its next run, its last outcome and an enabled switch; missed and failed runs SHALL show **Run now**. A new or existing schedule SHALL be edited in a sheet with the title, the prompt (with a **Use a template…** picker), the target (an open controllable session, or a new session with a profile and a folder), the time (once with a date and a time, or repeat with weekday chips and a time; the fields say the time is the computer's) and Delete. The date and the time SHALL come from the system's pickers — the compact date and time pickers on iOS (no date before today), the Material date and time dialogs on Android — shown in the phone's region format, never typed; a once schedule starts on tomorrow's date. The new session's folder SHALL be typed or chosen like in New session: **Recent** lists the profile's recent folders with a search box and **Browse** opens the folder browser, both as pages of the editor's sheet that come back to the fields with the folder filled in. A session's More options menu SHALL offer **Schedule a prompt…**, opening the editor with that session as the target. None of this SHALL appear on a daemon that does not announce `schedules`, nor in the offline demo. Texts in pt-BR, en-US and es-ES.

#### Scenario: From the session menu
- **WHEN** the user picks Schedule a prompt… in a session's menu and saves "Run the tests" once tomorrow at 08:00
- **THEN** the schedule appears in Scheduled prompts targeting that session, with tomorrow 08:00 as its next run

#### Scenario: Older daemon
- **WHEN** the daemon's `auth.ok` has no `schedules`
- **THEN** Settings shows no Scheduled prompts entry and the session menu no Schedule a prompt… item

#### Scenario: Picking the time
- **WHEN** the user taps the time of a schedule on an iPhone set to a 12-hour region
- **THEN** the system's compact time picker opens showing "9:00 AM", and choosing 2:30 PM saves the schedule at 14:30 with no format error possible

#### Scenario: Folder from the recent ones
- **WHEN** the user targets a new session, taps Recent and picks `~/code/app`
- **THEN** the sheet goes back to the fields with `~/code/app` as the folder
