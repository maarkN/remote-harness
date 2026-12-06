## Why

The en-US copy mixes sentence case and title case on buttons, menu items and titles ("Open settings" vs "Open Settings"), notification titles are in sentence case, error titles say nothing ("It did not work", "Couldn't complete the action"), raw English error text reaches the screen, "daemon", "tmux" and "pane" show up in about 26 strings, the computer is a "machine" in some places (against `GLOSSARY.md`), the active computer can be renamed and forgotten from two cards in Settings → Computer, and some bodies explain the mechanism instead of the effect (#661, part of the HIG review #640). HIG `buttons.md`: "Using title-style capitalization, consider starting the label with a verb"; `notifications.md`: "Use title-style capitalization and no ending punctuation."; `alerts.md`: "Avoid writing a title that doesn't convey useful information"; `writing.md`: "Avoid robotic error messages" / "avoiding jargon" / "If you can use fewer words, do so."

## What Changes

- en-US: title case for buttons, menu items, navigation, sheet and card titles, in-app notice titles and keyboard shortcut titles (about 250 strings, found from where each key is used); sentence case kept for labels, switch titles, hints, body text and alert titles that are full questions. The daemon's notification titles in title case.
- Failures titled by what failed: per-action titles replace the generic ones ("Couldn't Resume the Session", "Couldn't Change Notifications", "Couldn't Change the Live Status", "Couldn't Change the Model", "Couldn't Update the Schedule"…); `errorMessage` no longer shows a raw error's English message, it reads "Something went wrong. Try again." (translated).
- No "daemon", "tmux" or "pane" in user-facing strings outside commands to run; screens that need a newer computer say to update Remote Harness there, with the command; "your computer" replaces "your machine" in the three languages.
- Settings → Computer: the connection card becomes a status card titled "Computer"; renaming and forgetting live only in the Computers list.
- Shorter bodies that say the effect (pairing confirmation code, device name, closing a session).
- pt-BR and es-ES get the same wording fixes (jargon, computer, error titles, bodies), with their own capitalization.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `i18n`: new "Copy style" requirement.
- `product-identity`: "Machine wording" (computer, no daemon/tmux/pane, one place to rename and forget).
- `app-shell`: "Settings screen" (the Computer section), "In-app notices" (title-case notice titles).

## Impact

- App: i18n catalogs (en-US, pt-BR, es-ES), `error-message.ts`, `MachineCard` (rename and forget removed), the call sites of the generic failure titles; tests that check exact strings.
- Daemon: the en-US push titles (`core/i18n/en-US.ts`) and their tests.
- No protocol change.
