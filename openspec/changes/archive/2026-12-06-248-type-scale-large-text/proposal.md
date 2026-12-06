## Why

The app's type scale sits below iOS's sizes (#645, part of the HIG review #640): body text is 14 pt against iOS's 17 pt, the most used size is the 11 pt floor, and the conversation is 14/21. Text already grows with Dynamic Type, but the layouts don't follow: fixed heights hold text, the session card's second line packs four single-line texts side by side, the permission buttons stay in one row, and the 92 single-line limits never relax, so at the accessibility sizes text gets cut or overlaps. HIG: "Use recommended defaults for custom type sizes" and "Make sure your app's layout adapts to all font sizes… Keep text truncation to a minimum as font size increases."

## What Changes

- **New type scale.** `xs 12 / sm 13 / md 16 / lg 18 / xl 22 / xxl 28` (was `11 / 12 / 14 / 16 / 20 / 26`). Body text, the conversation and the composer are 16 pt (JetBrains Mono is wider than SF, so 16 pt reads close to SF's 17); nothing is smaller than 12 pt. The conversation's line height follows (24). The navigation title takes the body size from the scale instead of a literal.
- **Large text mode.** When the system text size reaches 135 % or more (`fontScale ≥ 1.35`, the first accessibility sizes), the app is in large text mode, mirrored once at the root:
  - a line limit on text allows twice as many lines (a one-line title may take two);
  - the session card moves its time under the title and stacks its folder · branch · worktree · shared-checkout line, one item per line; the waiting strip moves the profile under the title;
  - the permission card's and the waiting strip's Deny / Always / Allow buttons stack vertically;
  - the session details under the navigation bar wrap, with the mode selector on the next line;
  - the session list's header and the waiting strip scroll with the list (at the largest size they filled the screen and left no list to scroll);
  - in a session, the details above the conversation scroll within 25 % of the window and the content between the conversation and the composer (permission cards, queue, banners) within 40 % (at the largest size they took the whole screen and pushed Allow and the composer off it).
- **Layouts grow with text.** Rows that held text in a fixed height (the session list title row, the keyboard toolbar and its triggers, the special keys) take a minimum height instead; button labels wrap inside the button instead of overflowing it; the composer's one-line height follows the text size.
- **Chrome is capped.** Navigation bar titles, the special keys and the keyboard toolbar's triggers grow up to 150 % of their size and keep their line limit, so the bars never clip them and the toolbar keeps its height when the keys are expanded.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `app-shell`: new requirements "Type scale", "Layouts for large text", "Screens usable at the largest text size" and "Capped text in bars and keys".

## Impact

- App only: `core/theme/tokens.ts`, a new pure `core/theme/text-scale.ts` with tests, the theme store and `ThemeProvider` (mirror the large text mode), `ui/Text.tsx` (`chrome`, `fixedLines`), `ui/Button.tsx`, `ui/stack-options.ts`, `sessions/SessionsScreen.tsx`, `sessions/components/{SessionRow,ListTitle}.tsx`, the session route (title, details row), `conversation/ConversationScreen.tsx`, `conversation/composer-height.ts` with tests, `conversation/components/{Markdown,PromptComposer,KeyBar,KeyboardToolbar}.tsx`, `hands-free/HandsFreeBar.tsx`, `permissions/components/{PermissionCard,WaitingStrip}.tsx`.
- Everything that uses the scale gets bigger; the lists (FlashList 2) measure rows themselves, so no item size changes.
- No protocol or daemon changes. The home screen widgets and the Live Activity keep their own sizes.
