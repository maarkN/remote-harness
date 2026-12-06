## Why

Several controls are under the HIG's 28 × 28 pt minimum for iOS and iPadOS, and the decisions that matter most sit crowded together (#648, part of the HIG review #640): the permission mode pill is about 20 pt tall with no extra touch area, the running/waiting counters in the computer line are about 27 pt and 8 pt apart, the button that removes a photo from the prompt is 20 pt, Deny / Always / Allow are 34 pt buttons 8 pt apart, filter chips are about 30 pt with 6 pt gaps, and the session header's actions are 4 pt apart. HIG, `accessibility.md › Mobility`: "iOS, iPadOS | 44x44 pt | 28x28 pt" and "Consider spacing between controls as important as size… about 12 points of padding around elements that include a bezel."

## What Changes

- **Small controls reach 28 × 28 pt.** The permission mode pill (Claude and Codex) is at least 28 pt tall with extra touch area around it; the computer switcher and the running/waiting counters are 28 pt tall and 12 pt apart; the remove-photo button grows to 24 pt with touch area that keeps it over 28 pt inside the strip.
- **Decisions at 44 pt, 12 pt apart.** The answer buttons of the permission card, the waiting strip, the plan card, the question card and the handover card keep their compact label but are 44 pt tall, with 12 pt between them (side by side or stacked).
- **Chips at 36 pt.** Filter chips are at least 36 pt tall, 8 pt apart, in the session list, the filters sheet, the new session screen, the schedule editor and the setup guide.
- **Header actions 12 pt apart.** The session's navigation bar actions (mute, terminal, inspector, more) keep 12 pt between them, and the session title's width follows the bar so it stops 12 pt before them (with the fixed 200 pt maximum it ran under the mute button on a 402 pt iPhone once the actions spread out).
- **Button** gains `tall`: a compact label and padding at the full 44 pt height.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `app-shell`: new requirement "Touch targets and spacing".

## Impact

- App only: `ui/Button.tsx`, `ui/Chip.tsx`, `mode/ModeSelector.tsx`, `sessions/components/MachineLine.tsx`, `attachments/components/AttachmentChips.tsx`, `permissions/components/{PermissionCard,WaitingStrip,PlanCard,QuestionCard,HandoverCard}.tsx`, the session route's header actions and title, a pure `conversation/header-title.ts` with tests, the chip containers (`SessionsScreen`, `SessionFiltersSheet`, `NewSessionScreen`, `ScheduleEditorForm`, `SetupGuideScreen`), and a source test that pins the sizes.
- No protocol or daemon changes.
