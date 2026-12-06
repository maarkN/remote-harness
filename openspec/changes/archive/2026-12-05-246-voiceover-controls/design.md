## Context

See proposal.md. React Native 0.86 (Fabric) builds the label of an accessible element that has no `accessibilityLabel` from its descendants, using each descendant's own `accessibilityLabel` when it has one and skipping those with `accessibilityElementsHidden` (`RCTRecursiveAccessibilityLabel`). Session cards are `Pressable`s inside a `ReanimatedSwipeable`, so the swipe buttons are off screen and unreachable by VoiceOver. `subagents/SubagentIcons.tsx` already conveys state by icon.

## Goals / Non-Goals

**Goals:**
- Every acceptance item of #647, with the labels in the three catalogs.
- Shared pieces instead of one-off props: `Heading`, `decorative`, pure helpers for the row actions and key names.

**Non-Goals:**
- Native menus and sheets (#649, #651), touch target sizes (#648), Bold Text / Increase Contrast (#646), copy changes (#661), widgets and the Live Activity (#663, #664).

## Decisions

- **Row actions from the swipe sides.** `rowAccessibilityActions(sides, hasSubagents)` in `features/sessions/actions.ts` returns the swipe keys (start side, then the end side without `more`), `subagents` when there are subagents, and `more` last. `SessionListItem` maps them to `{ name, label }` with the same short labels as the swipe buttons ("More actions" for `more`) and runs them through the same `onAction` / long-press paths, so a VoiceOver action and a swipe can never diverge.
- **Hide glyphs with `accessibilityElementsHidden` + `importantForAccessibility="no-hide-descendants"`** (exported as `decorative` from `ui/a11y.ts`) when the glyph is its own `Text`; when it shares a `Text` with words, that `Text` gets an `accessibilityLabel` without the glyph. Both work inside grouped elements because of how Fabric builds their labels.
- **Tool call icons** reuse the subagent set (`LoaderCircle`, `CircleCheck`, `CircleX`) so a state looks the same in both places.
- **Connection dot shape**: filled when `open`, a ring of the same color otherwise. The textual state goes into the switcher's label; the wrapper `View`'s label, which no screen reader could reach, goes away.
- **Key names** come from `keyAccessibilityName(key)` in `KeyBar` (a typed table `Key → a11y.keys.*`, digits read as themselves), tested like other pure tables.
- **`Heading`** is `Text` with `weight="bold"` and `accessibilityRole="header"`; card and sheet titles move to it. List item names and the session header title (a button) stay `Text`.

## Risks / Trade-offs

- [Custom actions only show in VoiceOver's actions rotor] → That is the platform pattern for swipe actions (Mail, Messages); the card's hint is unchanged.
- [Radio role on Android needs `checked`, iOS reads `selected` too] → The options set `checked`; `Chip`s that already use `selected` stay as they are.
- [The VoiceOver pass itself needs a device] → Listed in the PR test plan; the structure (labels, roles, states) is reviewed in code and the pure parts are tested.
