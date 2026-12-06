## Why

VoiceOver users hit gaps in the app's custom controls (#647, part of the HIG review #640). On a session card only "Subagents" is an action: close, hide, mute, pin and the action sheet live behind swipe and long press, and the card has no role nor selected state (iPad selection is visual only). "Send now" is a long press with no alternative. Tool call, connection and filter-counter states are told by a colored dot alone, read as "black circle". The filters dot, the running-subagents dot and the current permission mode are missing from their buttons' labels. Collapsible blocks have no role or expanded state. The key bar reads "^C" and "⏎", mode options read "●/○" with no role, file suggestions, two switches and the sidebar backdrop have no label, decorative glyphs ("●", "▾", "⎿", "⌂", "⚠", the composer's ">") are read aloud, and card and sheet titles are not headings.

## What Changes

- **Session card**: its swipe actions (Mute/Unmute, Pin/Unpin, Close or Hide) and "More actions" (the long-press sheet) are VoiceOver actions next to "Subagents"; the card is a button with a selected state.
- **Composer**: "Send now" is a VoiceOver action of Send when it is offered.
- **State by shape and text**: a tool call shows a per-state icon (running, done, failed) and says its state; the computer switcher says the connection state and its dot is filled only when connected; the running/waiting counters are buttons with a selected state and an underline while they filter.
- **Labels carry indicators**: "Filters, on" while filtering, "More options, N subagents running", "Permission mode: plan".
- **Roles and states**: the Thinking, compaction summary, tagged and unknown blocks and the tool call header are buttons with an expanded state; mode options (Claude Code and Codex), the always-allow scopes and the new-session profile choice are radios with a checked state.
- **Labels**: each key bar key has a translated name ("Control-C", "Return", "Up arrow"…); file and folder suggestions, the profile mute switches, the "create a branch first" switch and the sidebar/inspector backdrops are labeled.
- **Decorative glyphs are hidden** from screen readers, and card and sheet titles are headings (a shared `Heading`).
- All new texts in en-US, pt-BR and es-ES.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `app-shell`: new requirement "Custom controls with a screen reader" (headings, decorative glyphs, radios, switches, backdrops).
- `app-session-list`: new requirement "Session list with a screen reader" (card actions, role and selection, connection state, counters, filters indicator).
- `app-conversation`: new requirement "Conversation with a screen reader" (tool call state, collapsibles, key bar, Send now, More options indicator, mode label).

## Impact

- App only: `ui/` (new `Heading` and `decorative`, `OverlaySidebar`, `MasterDetailLayout`, `ConnectionBanner`), `features/sessions` (row, list item, actions, machine line, filters, close sheet), `features/conversation` (tool call card, messages, key bar, composer), `features/mode`, `features/permissions`, `features/lifecycle`, `features/autocomplete`, `features/mute`, `features/changes`, `features/workflows`, the session screen header, and the card/sheet titles across Settings and sheets.
- New pure helpers with Vitest tests: the session row's VoiceOver actions and the key names.
- i18n: a new `a11y` group in the three catalogs.
- No protocol or daemon changes.
