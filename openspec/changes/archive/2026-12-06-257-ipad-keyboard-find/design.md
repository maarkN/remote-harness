## Context

See proposal.md › Why. Key handling lives in `core/keyboard/key-commands.ts`: a JS stack of handlers per combination (newest first, `false` passes the key on) over the native commands of `react-native-key-command`, patched in `patches/` for priority. Native commands are registered once and never removed, because a build without the patch cannot unregister on iOS. The shell (`(main)/_layout.tsx`) registers Esc as "back"; `Sheet` and the composer's suggestions register Esc on top of it.

## Goals / Non-Goals

**Goals:** HIG find shortcuts in the conversation; Esc never leaves a screen while an overlay is up; titled commands for the system list.

**Non-Goals:** a hand-built `UIMenuBuilder` menu (the commands come from the responder chain and the system groups them); Android's Meta+/ shortcut list (`onProvideKeyboardShortcuts`).

## Decisions

- **⌘F target from the pathname.** A pure `findTarget(pathname)` returns the session id only on the conversation route (`/session/<id>`), so the terminal, changes and subagent screens keep ⌘F as list search. ⌘F then opens the bar when closed (`openFind`) and asks the bar to focus its field otherwise (a `findFocus` counter in the shortcuts store, like ⌘L's `composerFocus`).
- **⌘G direction.** The bar counts from the newest match ("1/3") and Return goes to the older one, so ⌘G does the same and ⇧⌘G goes back to the newer one. The sheet and the system list say "older / newer match" rather than "next / previous", which the buttons use spatially.
- **Esc on the find bar** is a `useKeyCommand` in `FindBar`, active while its screen is focused: it passes the key on (`false`) when another field (the composer) is focused, so Esc in the composer still blurs it; otherwise it closes the bar. ModeSelector's two modals and the image viewer register Esc while open, like `Sheet`.
- **Titles in the native registration.** The patch adds `title` to `HardwareShortcut` and sets `title` and `discoverabilityTitle` on the `UIKeyCommand` it builds. In JS one table (`keyCommandTitles(t, keys)`, pure, tested) maps combinations to titles from the `shortcuts.*` strings; `useKeyCommandTitles` (root shell) installs it and re-installs it when the language changes. `sync` registers a combination with its title only while it has a live handler, and re-registers (unregister + register, as for priority) when the title or priority it needs changes. Alternative: titles passed by each `onKeyCommand` caller — rejected, as several callers share a combination (Esc) and the shell's would have to repeat the sheet's labels.
- **Old binaries.** The patch change moves the native fingerprint, so this JS only ships to builds with the titled patch; `title` is a plain extra field the old native side would ignore anyway.

## Risks / Trade-offs

- [The iPadOS menu bar may list responder-chain commands differently from the hold-⌘ overlay] → device check in the PR; the overlay is the requirement's main target.
- [Re-registering a titled command when its handler comes and goes] → only for titled combinations; native calls run in order on the main queue, and the duplicate filter absorbs a double event.
