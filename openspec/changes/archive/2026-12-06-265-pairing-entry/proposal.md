## Why

Pairing by hand is harder than it needs to be: the link field has the default keyboard, no Go, no accessibility label and no Paste button, and Connect is enabled while it is empty; the confirmation code enables Pair with fewer than six digits, only then says "Type the 6 digits." and never goes out by itself; and when a computer rejects the phone the banner reads a lowercase "pairing rejected — pair again" with nothing to tap (#658, part of the HIG review #640). HIG `virtual-keyboards.md`: "Choose a keyboard that matches the type of content people are editing."; `entering-data.md`: "let people provide data… by pasting it" / "make the button available only after people enter the data you require."; `alerts.md`: an indicator "that people can choose to learn more".

## What Changes

- Link field: URL keyboard, no autocapitalization or autocorrection, accessibility label, Go connects, a **Paste** button fills it from the clipboard, Connect disabled while empty.
- Confirmation code: only digits (shown `123 456`), Pair enabled at six digits, and the sixth digit sends the code by itself.
- Rejected banner: "This phone was removed from {{machine}}." with **Pair Again**; the whole strip is a 44-point button that opens Pair.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `app-pairing`: "Manual entry" (keyboard, Go, Paste, disabled Connect); new "Confirmation code entry" and "Rejected pairing banner".

## Impact

- App only: `src/features/pairing` (`PairScreen` link form, `ConfirmCodeStep`, `confirm-code.ts` with tests), `src/ui/ConnectionBanner.tsx`, i18n catalogs (en-US, pt-BR, es-ES).
