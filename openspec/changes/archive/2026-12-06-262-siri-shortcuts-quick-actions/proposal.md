## Why

Siri's permission confirmation reads "Continue" because `requestConfirmation` has no action name, and **Reply to a session** sends the dictated text straight to the agent while Android asks to confirm. The App Shortcuts have no SF Symbol nor short title, nothing in the app makes them discoverable, and the answers repeat the app name ("Remote Harness didn't answer…"). The app icon has no Home Screen quick actions (#666, part of the HIG review #640). HIG `snippets.md` › Best practices: "Choose a descriptive label for a confirmation snippet's primary button… the system default is Continue."; `app-shortcuts.md` › Mobile: "Each App Shortcut includes a symbol from SF Symbols" / "Make App Shortcuts discoverable in your app."; `siri.md`: "Omit your app name from responses."; `home-screen-quick-actions.md`: "People tend to expect every app to provide at least one useful quick action".

## What Changes

- **Answer the pending permission** confirms with a button named **Allow** or **Deny** (`ConfirmationActionName.custom`, Deny destructive).
- **Reply to a session** first asks the app which session would get the text (`replyTarget`, no sending), then confirms "Send “…” to “…”?" with **Send** before sending.
- The App Shortcuts get short titles and SF Symbols; Settings → Voice gets a Siri tip (the phrases and an Open Shortcuts button) on iOS.
- Answers without the app name: "Couldn't get an answer in time. Try again." / "Open the app once, then try again." (three languages).
- Home Screen quick actions: static **New Session** (`plus`) and **Waiting for You** (`hand.raised`) in the Info.plist with translated titles, and up to two live sessions as dynamic ones from the list already kept for Siri; the module's app delegate subscriber hands the chosen action to JavaScript (cold and warm starts, through Expo's scene delegate), which opens New session, the list filtered to waiting sessions, or the session.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `voice-assistants`: "Siri and Shortcuts actions" (symbols, short titles, reply confirmation, tip, answers without the app name), "Permission answers by voice" (named confirmation buttons), "Launcher shortcuts" (iOS quick actions).

## Impact

- `modules/voice-assistant`: App Intents Swift (confirmations, App Shortcuts), strings (`app-intents/strings.ts`), the iOS module (dynamic quick actions, `takeQuickAction`, `onQuickAction`) and a new app delegate subscriber.
- App: `features/assistant` (`replyTarget`, quick action routing, Siri tip card), `features/sessions` (a filter request from outside the list), i18n catalogs, `app.config.ts` (static quick actions and their translated titles).
- Native parts ship with the next store build; the JavaScript handles builds without them.
