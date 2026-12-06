## 1. Layout by width and height

- [x] 1.1 `getLayoutClass`/`getWidthClass` take the window height (compact below 500 tall); `useWidthClass`/`useLayout` pass it; tests for iPhone landscape, iPad mini landscape and Split View
- [x] 1.2 Check every caller (`(main)/index`, `(main)/_layout`, `Sheet`, `SessionsScreen`, performance, `SmartComposer`, session screen) uses the same classes

## 2. iPhone orientation

- [x] 2.1 `withPerIdiomOrientation` writes `UISupportedInterfaceOrientations~iphone` (portrait + both landscapes) from exported constants; Android stays portrait; test in `scripts/app-config.test.ts`
- [x] 2.2 Verify the generated Info.plist (`expo config --type introspect`)

## 3. Safe area on every edge

- [x] 3.1 `Screen` always pads `left` and `right`
- [x] 3.2 iOS `Sheet` pads `left`, `right` and `bottom`
- [x] 3.3 `TransientBar` takes side offsets, `StatusHost` passes the insets; `NoticeBanner`, `ShakeToReport` and the image viewer's bottom bar add the side insets

## 4. Pointer effect

- [x] 4.1 `src/ui/pointer.ts` (`hasPointer`) with tests and `src/ui/Pressable.tsx` that adds `cursor: 'pointer'`
- [x] 4.2 Every file imports `Pressable` from `@/ui` (or `./Pressable` inside `src/ui`); backdrops opt out with `noPointer` (`cursor: 'auto'`)
- [x] 4.3 Remove the unreachable hover state from `IconButton` and `SessionRow`
- [x] 4.4 Source scan test: no `Pressable`/`Touchable*` from `react-native` outside `src/ui/Pressable.tsx`

## 5. Multiple windows

- [x] 5.1 Record the decision next to `UIApplicationSupportsMultipleScenes`

## 6. Verification

- [x] 6.1 Typecheck, tests and Biome for the mobile app
- [x] 6.2 `npx expo export --platform ios` bundles
- [x] 6.3 The PR test plan lists the device passes: iPhone in landscape (list, conversation, sheet, transient status), the pointer effect on iPad with a trackpad, and iPhone Duo's poses in Device Hub (outer, inner, partial fold, Split View)
