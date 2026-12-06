## Context

`UndoBar` (a bar at the bottom of the session list with one action and a 5 s timer) is the only non-modal feedback the app has besides the Android toast that `copyText` shows. Everything else goes through `Alert.alert`. The notice banner and the undo bar run their timers whatever the accessibility settings, and only the undo bar calls `announceForAccessibility`.

## Goals / Non-Goals

**Goals:** one non-modal way to report a quick outcome, shared by every feature; inline errors in forms; no timer while a screen reader runs; native action sheets for choices; specific loading text with an indicator; visible copy confirmation.

**Non-Goals:** rewording existing strings (#661 does the en-US copy pass), changing confirmations of destructive actions, Android-specific redesigns (Android keeps `Alert` for choices).

## Decisions

- **Store + host, not a context.** `src/core/feedback/status-store.ts` is a small Zustand store (`show`, `dismiss`; a new status replaces the current one and gets a fresh id) with no React Native import, so it is tested with Vitest. `showStatus()` can be called from plain functions (`copyText`, menus) as well as components. `StatusHost` in `src/ui` is mounted once in the root layout, so the pairing and setup screens get it too.
- **One bar component.** `TransientBar` draws the line (tone icon, message, optional action, Dismiss while a screen reader runs) and owns the timer through `useAutoDismiss(id, ms, onDismiss)`, which does not start while `AccessibilityInfo.isScreenReaderEnabled()` is true and announces the message on appear. `UndoBar` becomes a `TransientBar` with the undo action; `NoticeBanner` uses the same hook for its timer.
- **Haptics by tone** in the host: success → `notificationAsync(Success)`, error → `notificationAsync(Error)`, neutral → none.
- **Inline errors** where a form already has room: the commit panel keeps an `error` line above its actions (and inside the commit / PR sheet while it is open); the schedule editor shows its save / delete failure under the form. Lists and toggles use the transient status.
- **Choices.** `showChoices()` in `src/ui/choices.ts` wraps `ActionSheetIOS` (title, options, cancel, destructive index, `anchor`, theme tint and appearance) and falls back to `Alert` on Android, like the command and link menus already do. The anchor comes from the pressed view (`pressAnchor(event)`), moved from the commands feature to `src/ui` so both use it.
- **Revoked notice.** `useRevokedNotice` keeps `revokedFrom` for the pairing screen when no computer is left (the card clears it on dismiss or pairing) and shows a neutral transient status otherwise.
- **`copyText` moves to `src/ui/copy-text.ts`** (it is used by four features). With `toast` it now shows the transient status on both platforms instead of an Android toast. Buttons swap their icon for a check and their label for "Copied" through `useCopied`.
- **`LoadingRow`** in `src/ui`: `ActivityIndicator` plus a label, `accessibilityRole="progressbar"` with `busy` state.

## Risks / Trade-offs

- A status at the bottom can sit under the keyboard while typing. It is used after actions that close the keyboard (sending, sheets closing) or from lists; the composer's attach and dictation flows keep the keyboard open, so polishing unavailable shows above the safe area anyway and is still announced.
- Keeping bars up while VoiceOver runs means one more element in the reading order until dismissed; that is the guideline's point.
