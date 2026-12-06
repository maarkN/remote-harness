## Why

The Apple HIG review (#640, sub-issue #668) found that the iPhone app is locked to portrait, a poor fit for a terminal and diff viewer, and that iPhone Duo's poses and side controls need a layout that follows the window and its safe area on every edge. On iPad with a trackpad or mouse, only `IconButton` and `SessionRow` try to react to the pointer, and their `onHoverIn` handlers never fire on iOS (React Native only wires them there behind a native feature flag that is off), so every control looks inert under the pointer. Multiple windows on iPad were never evaluated.

## What Changes

- iPhone rotates to both landscapes (never upside down); iPad keeps all four orientations; Android stays in portrait.
- The two- and three-column layouts also need height: a window shorter than 500 points (iPhone in landscape) uses the phone layout, whatever its width.
- Screens, iOS sheets and the bars drawn over them (transient status, in-app notice, the report button) stay clear of the safe area on the sides as well, so nothing sits under the sensor housing in landscape or under side controls.
- Every control that acts on tap gets the system pointer effect (`cursor: 'pointer'`, which React Native maps to `UIHoverAutomaticEffect` on iOS 17+), through one `Pressable` in `src/ui` that the whole app uses; backdrops, disabled controls and long-press-only content do not. The unreachable `onHoverIn` state in `IconButton` and `SessionRow` goes away.
- Multiple windows on iPad are evaluated and declined for now (one React Native runtime, one router and one daemon connection per app); the decision is recorded next to `UIApplicationSupportsMultipleScenes`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `app-shell`: the tablet layout requirement gains the height condition; new requirements for orientation and safe area, the pointer effect on controls, and a single window on iPad.

## Impact

- `apps/mobile/app.config.ts`: per-idiom `UISupportedInterfaceOrientations~iphone`, the multiple-scenes decision. Native change: the app's runtime fingerprint changes, so this ships in a store build (OTA updates do not reach older builds).
- `apps/mobile/src/core/layout`: `getLayoutClass`/`getWidthClass` take the height.
- `apps/mobile/src/ui`: new `Pressable` and `pointer.ts`, `Screen`, `Sheet`, `TransientBar`, `StatusHost`, backdrops; about 70 feature files switch their `Pressable` import.
- `apps/mobile/src/features`: `NoticeBanner`, `ShakeToReport`, `SessionRow`.
- No protocol, daemon or i18n changes.
