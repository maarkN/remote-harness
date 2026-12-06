## MODIFIED Requirements

### Requirement: Siri and Shortcuts actions
On iOS 16 and later the app SHALL offer three actions to Siri, the Shortcuts app and Spotlight: **Reply to a session** (a session and a text), **Answer the pending permission** (allow or deny) and **What's waiting**. Each action SHALL have App Shortcuts phrases that include the app name in pt-BR, en-US and es-ES, a short title and an SF Symbol (`text.bubble` reply, `checkmark.shield` answer, `hand.raised` what's waiting), and every title, parameter name and fixed sentence SHALL exist in the three languages. Spoken and shown answers SHALL NOT repeat the app name ("Couldn't get an answer in time. Try again."). **Reply to a session** SHALL say which session gets the text and ask to confirm, with a **Send** button, before sending anything. On iOS, Settings → Voice SHALL show a tip with the phrases to say to Siri and a button that opens the Shortcuts app.

#### Scenario: Reply by voice
- **WHEN** the user says "Reply in Remote Harness", dictates "run the tests again" and taps Send on the confirmation
- **THEN** the text is sent to the chosen session as a prompt, exactly like the reply field (`mode` auto), and Siri says it was sent to that session's title

#### Scenario: Reply not confirmed
- **WHEN** Siri asks "Send “run the tests again” to “api-refactor”?" and the user cancels
- **THEN** nothing is sent

#### Scenario: Shortcuts app
- **WHEN** the user opens the app's App Shortcuts in the Shortcuts app or Spotlight
- **THEN** each one shows its SF Symbol and its short title in the phone's language

#### Scenario: No answer in time
- **WHEN** the app does not answer an action within 15 seconds
- **THEN** Siri says "Couldn't get an answer in time. Try again.", without the app name

#### Scenario: Ask what is waiting
- **WHEN** the user asks Siri what is waiting in Remote Harness
- **THEN** Siri says how many sessions of the active computer wait for the user and how many are running, naming the waiting ones

### Requirement: Permission answers by voice
**Answer the pending permission** SHALL pick the oldest request of the active computer that is a plain permission (not a question, a plan or a request handed over to the terminal), SHALL read what it asks for (the same title the app shows) and SHALL ask for confirmation before sending allow or deny, with a confirmation button that names the action (**Allow** or **Deny**, the latter shown as destructive) instead of the system's "Continue". With no such request, it SHALL say so; with only questions or plans waiting, it SHALL say they must be answered in the app.

#### Scenario: Deny by voice
- **WHEN** a Bash command waits for permission and the user says "deny" to Siri and taps the Deny button of the confirmation
- **THEN** `permission.respond` with `deny` is sent for that request and Siri confirms it

#### Scenario: Only a question waiting
- **WHEN** the only pending request is an interactive question
- **THEN** nothing is answered and Siri says to answer it in the app

### Requirement: Launcher shortcuts
On Android the app SHALL publish dynamic launcher shortcuts for up to four of the active computer's live sessions (waiting first, then the most recent), each opening that session's reply with the message field focused, and SHALL remove them when the list is emptied. On iOS the app icon SHALL offer Home Screen quick actions: two static ones, **New Session** (`plus`, opens the New session screen) and **Waiting for You** (`hand.raised`, opens the session list filtered to the sessions waiting for the user), available before the app first runs and translated in the three languages, and up to two of those live sessions as dynamic ones (named by their titles, opening the session), replaced with the list and removed when it is emptied.

#### Scenario: Long press on the icon
- **WHEN** the user long-presses the app icon while two sessions are live
- **THEN** both sessions appear as shortcuts named by their titles, and choosing one opens it ready to type

#### Scenario: New Session from the Home Screen
- **WHEN** the user long-presses the app icon on an iPhone in pt-BR and picks "Nova sessão"
- **THEN** the app opens on the New session screen

#### Scenario: Waiting for You
- **WHEN** the user picks "Waiting for You" while the app was closed
- **THEN** the app opens the session list showing only the sessions waiting for the user

#### Scenario: Recent session
- **WHEN** a session "api-refactor" is waiting and the user picks it among the quick actions
- **THEN** the app opens that session
