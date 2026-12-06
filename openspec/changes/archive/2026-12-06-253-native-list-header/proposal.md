## Why

On iPhone the session list hides the native header and draws its own: a 44 pt title row that mimics the bar and an animated collapsing header with the mark, search, filters and settings. It has no large title, no Liquid Glass, no scroll edge effect, while every other screen uses the native header. New session is a Material FAB that makes the undo bar reserve room. Headers paint the theme color over the bar's material, and the ☰ keeps a glass capsule while the right buttons hide it (#652, part of the HIG review #640). HIG `toolbars.md`: large titles on iPhone, one primary action on the trailing side, fewer toolbar backgrounds; `search-fields.md`: search at the bottom, as in Mail and Notes.

## What Changes

- iPhone session list: the system header with a large title that collapses on scroll, settings and filters (filled icon while a filter is on) on the trailing edge, and a bottom toolbar with the search field and New session (`square.and.pencil`). The machine line, chips, waiting strip and banners scroll in the list under the title. No drawn title row, no sliding mark, no FAB. Cmd+K / Cmd+F focus the native search field.
- iOS headers stop painting the theme color: the bar shows the system material (transparent bar with the chrome material blur before iOS 26, Liquid Glass from 26), with the theme's text color as tint; the system follows the theme's scheme through `Appearance.setColorScheme`.
- The tablet ☰ is drawn without the shared glass capsule, like the trailing actions.
- Android is unchanged (drawn collapsing header, FAB, theme-colored header).
- Out of scope: content scrolling under the bar on the other screens (their headers stay opaque in layout terms; only the paint changes), iPad sidebar header (#653, #567).

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `app-session-list`: "Header and machine line", "New session floating action button" and "Collapsing header on scroll" — iPhone uses the native header, Android keeps the drawn one and the FAB.
- `app-shell`: new requirement "System header material on iOS".

## Impact

- App only: `app/(main)/index.tsx`, `features/sessions/SessionsScreen.tsx`, new `features/sessions/components/SessionListNativeHeader.tsx` (Expo Router `Stack.Screen`, `Stack.SearchBar`, `Stack.Toolbar`), `ui/stack-options.ts`, `ui/header-actions.tsx` (`headerLeftAction`), `app/(main)/_layout.tsx`, `core/platform` (`majorVersion`, tested).
- No native dependency, protocol, daemon or translation changes.
