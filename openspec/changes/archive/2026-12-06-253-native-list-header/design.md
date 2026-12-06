## Context

Expo Router 57 has `Stack.SearchBar`, `Stack.Toolbar` (placements `left`, `right`, `bottom`; `Button`, `Menu`, `SearchBarSlot`, `Spacer`) and the native-stack options `headerLargeTitleEnabled`, `headerTransparent`, `headerBlurEffect`. In react-native-screens 4.26 the bar's appearance is built with `configureWithOpaqueBackground` unless the background color is fully transparent, so a header without a color is an opaque system-background bar, not a material.

## Decisions

**Large title with a translucent bar on the list only.** The large title collapses with the first scroll view of the screen, which must use `contentInsetAdjustmentBehavior="automatic"`. The list therefore renders the FlashList first and moves everything that sat above it (banners, machine line, chips, waiting strip, unreachable notice) into its `ListHeaderComponent`, the path large text already used (#645). The bar is `headerTransparent`, so the list scrolls under it with the scroll edge effect (iOS 26) or the blur (earlier). `SessionListNativeHeader` renders after the list, since the bottom toolbar mounts a native view and would otherwise come first.

**Search in the bottom toolbar.** `Stack.SearchBar` plus `Stack.Toolbar.SearchBarSlot` puts it next to New session on iOS 26; earlier versions keep it in the bar, which UIKit does on its own. The field is uncontrolled: `onChangeText` feeds the same debounced query as the drawn field. `useSearchFocus` (Cmd+K / Cmd+F) focuses it through the search bar's ref. Because the automatic inset puts the top of the list above offset 0, a filter change no longer scrolls to offset 0 under the native header (it would hide rows under the title); the list keeps its place.

**Header paint on every iOS screen.** `headerStyle.backgroundColor: 'transparent'` builds a transparent appearance, and before iOS 26 `headerBlurEffect: 'systemChromeMaterial'` adds the material (on 26 the blur would overlap the scroll edge effect, so it is left off). Other screens keep `headerTransparent: false`, so their content still starts under the bar and no layout changes; only the fill goes. The material follows the app's light or dark scheme because the theme sets `Appearance.setColorScheme`.

**One drawing for header buttons.** The trailing actions already hide the shared glass capsule (`headerActions`, `hidesSharedBackground`) because their icons use the theme's colors; the ☰ now goes through `headerLeftAction`, the same native items API, instead of `headerLeft`, so both edges match.

**Android untouched.** The drawn collapsing header, the mark and the FAB stay (Material conventions), and its headers keep the theme color.

## Risks / Trade-offs

- [Rows hidden under a translucent bar if the inset did not apply] → the list is the screen's first view and uses the automatic inset; the PR lists the check.
- [Seam between the system material and the theme background on light themes] → accepted: the bar is meant to look like the system's.
- Not run on a simulator or device (the simulator on the development Mac did not respond); the PR lists the checks.
