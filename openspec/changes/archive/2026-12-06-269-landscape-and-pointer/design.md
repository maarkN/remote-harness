## Context

`app.config.ts` sets `orientation: 'portrait'`, which Expo writes to the unsuffixed `UISupportedInterfaceOrientations` (iPhone) and to Android's `screenOrientation`; `withPerIdiomOrientation` adds `UISupportedInterfaceOrientations~ipad` with all four. The layout classes in `src/core/layout/width-class.ts` only read the window width, so an iPhone Pro Max in landscape (956 × 440) would land in the two-column class. `Screen` pads the bottom safe area only, and the bars drawn over the app (`StatusHost`/`TransientBar`, `NoticeBanner`, `ShakeToReport`) only use `insets.top`/`insets.bottom`.

On the pointer: `IconButton` and `SessionRow` keep a `hovered` state from `onHoverIn`/`onHoverOut`. In React Native 0.86, `Pressability` only attaches hover handlers on iOS and Android when the native feature flag `shouldPressibilityUseW3CPointerEventsForHover` is on; it defaults to `false` (also in the OSS stable overrides), so those handlers never run. The `cursor: 'pointer'` view style, on the other hand, is applied natively on iOS 17+ as a `UIHoverStyle` with `UIHoverAutomaticEffect`, shaped to the view's border radius: the standard system highlight.

## Goals / Non-Goals

**Goals:**
- iPhone landscape with a layout that stays one pane when the window is short.
- Safe area on every edge for screens, iOS sheets and the bars drawn over them.
- The system pointer effect on every tappable control, enforced by a test so new screens get it too.
- A recorded decision on multiple windows.

**Non-Goals:**
- Android landscape (phones and tablets keep `screenOrientation="portrait"`; a separate change if wanted).
- iPhone Duo reserved regions beyond the safe area (the camera region and the fold): React Native exposes no `UIView.ReservedRegion`; the poses are checked by hand in Device Hub, and a native module is a follow-up only if that check shows content under a reserved region.
- Multiple windows on iPad.
- A custom hover look (backgrounds, scale) on top of the system effect.

## Decisions

**Per-idiom orientation keys.** `withPerIdiomOrientation` writes `UISupportedInterfaceOrientations~iphone` (portrait, landscape left, landscape right) next to the `~ipad` key. iOS prefers the idiom-suffixed key over the unsuffixed one, so the top-level `orientation: 'portrait'` keeps locking Android only. Expo never writes `~iphone`, and its `RequiresFullScreen` mod fills `~ipad` with the same four orientations (iPad multitasking requires them), so the result does not depend on the plugin order. Upside down stays off on iPhone, as in Apple's template (Face ID iPhones do not rotate there). The lists live in exported constants so `scripts/app-config.test.ts` checks them.

**Height gate at 500.** `getLayoutClass(width, height)` returns `compact` below 700 wide or below 500 tall; `getWidthClass` derives from it, so the list route (`(main)/index`, which shows the empty detail when `regular`) and the shell (`MasterDetailLayout`, which draws the sidebar from the layout class) never disagree. iPhones in landscape are 320–440 tall; the smallest iPad window height (iPad mini landscape, Split View, Slide Over) is over 700. The keyboard does not change the window height on iOS, so opening it never flips the layout. The names stay (`WidthClass`) to keep the change small; their doc comments say height counts too.

**Safe area by edge.** `Screen` always adds `left` and `right` to the edges it is given; `react-native-safe-area-context`'s native `SafeAreaView` computes insets for the view's own frame, so a screen in the detail column (not touching the window's left edge) gets no extra padding, and a list inside the sidebar's `SafeAreaView` is not padded twice. The iOS sheet's `SafeAreaView` covers `left`, `right` and `bottom`. The window-wide bars take the insets explicitly: `TransientBar` gets `left`/`right` offsets from `StatusHost` (the `UndoBar` sits inside a `Screen`, already padded), `NoticeBanner`, `ShakeToReport` and the image viewer's bottom bar add `insets.left`/`insets.right` to their offsets.

**One `Pressable`.** `src/ui/Pressable.tsx` wraps React Native's `Pressable` and puts `cursor: 'pointer'` first in the style when `hasPointer(props)` (in `src/ui/pointer.ts`, no `react-native` import, tested with Vitest) is true: not disabled and with `onPress` or `onPressIn` (a press-and-hold button). The caller's style comes after it, so a backdrop opts out with the exported `noPointer` (`cursor: 'auto'`) in its own style. Every file imports `Pressable` from `@/ui` (files inside `src/ui` from `./Pressable`), and a source scan test fails on a `Pressable` or `Touchable*` imported from `react-native` anywhere else. The scan is the same kind as the existing `no-hardcoded-colors` and `sheet-backdrop` tests, and it needs no Biome override. Alternatives considered: adding `cursor` by hand to ~120 call sites (no guarantee for new ones), and enabling the native hover flag (a native feature-flag override for a custom look the HIG does not ask for).

**Dead hover state removed.** `IconButton` and `SessionRow` drop `hovered`/`onHoverIn`/`onHoverOut` and the `hovered` styles: they never ran, and the system effect replaces them.

**Single window.** `UIApplicationSupportsMultipleScenes` stays `false`. Expo's `ExpoAppSceneDelegate` mounts one React Native root; a second scene would need a second runtime (twice the memory, a second Noise session with the daemon under the same device keys) or several surfaces on one runtime sharing one Expo Router state (both windows would navigate together) and one set of stores. The comment next to the flag records it; the spec states the behavior.

## Risks / Trade-offs

- [Native change] The new Info.plist key changes the runtime fingerprint: OTA updates of this change do not reach builds made before it. → It ships with the next store build; the PR says so.
- [Landscape screens not designed for 400 points of height] The composer, sheets and the terminal get little vertical room with the keyboard up. → Standard iOS behavior; screens already scroll and the sheet's `KeyboardAvoidingView` stays on (the window is `compact`).
- [Pointer effect on large rows] `UIHoverAutomaticEffect` on a full-width row is a soft highlight, which matches system lists.
- [Codemod across ~70 files] Only the import line changes; typecheck, Biome's import sorting and the scan test cover it.
