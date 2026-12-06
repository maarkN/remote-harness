## ADDED Requirements

### Requirement: Type scale

The app SHALL size text from one scale: 12, 13, 16, 18, 22 and 28 pt. Body text, conversation text and the prompt composer MUST be 16 pt, and no text in the app's screens MAY be smaller than 12 pt (the home screen widgets and the Live Activity keep their own sizes). Text MUST grow with the system text size (Dynamic Type), and conversation text MUST keep a line height of 1.5 times its size.

#### Scenario: Default size
- **WHEN** the system text size is the default and a session's reply is shown in the conversation
- **THEN** its text is 16 pt on 24 pt lines, and the session card's time and folder are at least 12 pt

#### Scenario: Text follows Dynamic Type
- **WHEN** the user raises the system text size
- **THEN** the conversation, the session list and Settings grow with it

### Requirement: Layouts for large text

When the system text size is 135 % of the default or more, the app SHALL be in large text mode, where layouts make room for text instead of cutting it: a text limited to N lines MAY take 2×N lines, the session card stacks its time and the items of its folder line one per line, the permission buttons (Deny, Always, Allow) stack vertically, and rows of details wrap. At every size, rows that hold text MUST grow with it and a button's label MUST wrap inside the button.

#### Scenario: Session card at an accessibility size
- **WHEN** the system text size is one of the accessibility sizes and the session list shows a session in a git worktree on a branch
- **THEN** the card shows a title of up to two lines over the card's width, then the time, the folder, the branch and the worktree each on its own line, with no text overlapping another

#### Scenario: Permission buttons stack
- **WHEN** the system text size is one of the accessibility sizes and a permission card asks for an answer
- **THEN** Deny, Always and Allow are full-width buttons one under the other, each label readable in full

#### Scenario: Session details wrap
- **WHEN** the system text size is one of the accessibility sizes and a session is open
- **THEN** the agent, profile, folder and state under the navigation bar wrap onto as many lines as they need and the permission mode selector takes the next line, never drawn over them

#### Scenario: Default sizes keep the compact layout
- **WHEN** the system text size is the default
- **THEN** the session card keeps its time beside the title and its folder line in one row, and the permission buttons share one row

### Requirement: Screens usable at the largest text size

At the largest accessibility text size the session list, the conversation and its composer SHALL stay usable. In large text mode the session list's header and the waiting strip MUST scroll with the list, and in a session the details above the conversation MUST scroll within 25 % of the window and the content between the conversation and the composer (permission cards, queue, banners) within 40 %. The empty composer MUST fit one line at the current text size.

#### Scenario: The session list scrolls
- **WHEN** the system text size is the largest accessibility size and the user scrolls the session list
- **THEN** the header and the waiting strip scroll away and the sessions come into view

#### Scenario: A permission in the conversation
- **WHEN** the system text size is the largest accessibility size and a session with a pending permission is open
- **THEN** the permission card scrolls within part of the screen, its Allow button can be reached by scrolling it, and the composer stays visible below it

#### Scenario: Empty composer
- **WHEN** the system text size is the largest accessibility size and the composer is empty
- **THEN** its placeholder shows on one full line, not clipped by the field

### Requirement: Capped text in bars and keys

Text in fixed-height chrome SHALL grow with the system text size up to 150 % of its default size and no further, keeping its line limit: the titles drawn in the navigation bar, the special keys and the triggers of the toolbar above the keyboard. The keyboard toolbar MUST keep the same height with the keys collapsed and expanded, and no navigation bar title MAY be clipped.

#### Scenario: Keys at the largest size
- **WHEN** the system text size is the largest accessibility size and the user expands the special keys above the keyboard
- **THEN** the keys show their labels at 150 % of their default size and the toolbar's height does not change

#### Scenario: Session title in the navigation bar
- **WHEN** the system text size is the largest accessibility size and a session is open
- **THEN** its title in the navigation bar is one line at 150 % of its size, truncated at the end, and not cut at the top or bottom
