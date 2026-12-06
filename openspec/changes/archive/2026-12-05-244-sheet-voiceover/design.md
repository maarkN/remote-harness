## Context

See proposal.md for the problem. The hand-made sheets share one shape:

```tsx
<Modal transparent …>
  <Pressable style={styles.backdrop} onPress={close}>   // dims, closes on tap
    <Pressable style={styles.sheet}>                     // swallows taps so they do not close
      …content…
```

A React Native touchable is accessible by default, and an accessible element hides its descendants from VoiceOver. `ui/Sheet` (#563) already avoids it: the backdrop is a `Pressable` filling the modal *behind* the sheet, with `accessible={false}`, and the sheet is a plain `View` with `accessibilityViewIsModal`. Each sheet keeps its own styles (bottom sheet, centered card on the mode pickers, keyboard-avoiding rename sheet); #649 will later replace them with native sheets.

## Goals / Non-Goals

**Goals:**
- One shared primitive for "backdrop + sheet container" so all sheets get the same accessibility behavior and #649 has a single seam to replace.
- No visual change to any sheet.

**Non-Goals:**
- Moving the hand-made sheets onto `ui/Sheet` (its header and close button would change every layout; #649 redoes them natively anyway).
- Esc on every sheet (#654), labels and roles inside the sheets (#647).

## Decisions

- **`ui/SheetFrame`.** Props: `onClose?`, `style` (the backdrop: fill and position), `sheetStyle`, `children`, `accessibilityLabel?`. It renders a `View` with the backdrop style, a `Pressable` filling it with `accessible={false}` and `importantForAccessibility="no"` (TalkBack) that calls `onClose`, and the sheet as a `View` with `accessibilityViewIsModal` and `onAccessibilityEscape={onClose}`. Because the backdrop is a sibling, not an ancestor, a tap inside the sheet never reaches it and the inner swallowing `Pressable` goes away; a drag that starts in the sheet's scroll view is no longer captured either. `ui/Sheet` uses it too, so the behavior has one home.
  - Alternative: migrate every sheet to `ui/Sheet` now. Rejected: it changes every sheet's header and spacing for an interim step.
  - Alternative: only add `accessible={false}` to the outer `Pressable` and swap the inner one for a `View`. Rejected: the inner `View` would no longer stop taps from bubbling to the backdrop, so a tap on a sheet's padding would close it.
- **Escape gesture on the sheet container.** iOS walks up from the focused element to the first view that handles `accessibilityPerformEscape`; the sheet container is an ancestor of everything inside it, so it needs no `accessible` itself. `onClose` undefined (closing session while busy) leaves both the tap outside and the escape gesture inert.
- **Guard as a source scan in Vitest** (like `no-hardcoded-colors.test.ts`): walk `src/**/*.tsx`, find each `<Pressable`/`<Touchable…` opening tag by tracking brace depth (so `=>` inside props does not end the tag), and flag it when it is not self-closing and either its props mention `backdrop` or it is the first element inside a `<Modal>`. The scanner has fixture tests of its own. A lint rule would need a Biome plugin; a test keeps it in the existing toolchain.

## Risks / Trade-offs

- [The scan is a heuristic over source text] → It catches the exact pattern the issue found and the obvious variant (first child of a `Modal`); fixture tests pin what it flags and what it allows (self-closing sibling backdrops such as `ConfirmSheet` and `MasterDetailLayout`).
- [VoiceOver behavior is only verifiable on a device or the Accessibility Inspector] → Left as a manual check in the PR test plan; the structure matches `ui/Sheet`, which already works.
