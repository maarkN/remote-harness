## Why

The Apple HIG review (#640, sub-issue #667) found that the amber accent meant four things (a running session, the primary button, the selected row and the brand) while a waiting session, the state the app exists for, used a second yellow: in the list and in the Dynamic Island, working and waiting were two near-identical yellows. Picking any theme but System also locked the appearance and ignored the iPhone's Automatic mode. The design was decided with the user on the prototype `docs/design/identity/states-and-themes.html` and recorded in ADR-0010.

## What Changes

- The theme's accent marks only a session that waits for the user. Each session state gets its own symbol and label: waiting ("waiting for you", an hourglass with a clock, accent), working (a spinning arc, neutral), idle (a double check, success), ended (a folder with a check, muted). The waiting strip, the permission and handover cards and the in-app notices of a waiting session move from `warning` to the accent; `warning` stays for warnings.
- The list's selected row becomes neutral (raised surface, muted border; the accent border only while it waits), the keyboard focus a border in the text color, and the pinned, following and draft markers muted. Running subagents and workflow agents stop using the accent too.
- The list header loses the product mark (and the sliding mark of Android's collapsing header).
- **BREAKING (user setting)**: themes become families that follow the system appearance (Remote Harness: Dark/Light, Catppuccin: Mocha/Latte, Dracula: Dracula/Light). There is no way to force dark or light any more; saved choices migrate once. "Match theme" for the app icon follows the family.
- The Live Activity, the Dynamic Island and the home screen widgets follow the same colors. In the Dynamic Island a working session shows the app mark whose waves count the turn's steps (1, 2, 3, 1…), driven by a new `steps` field in `LiveStatusProps` that the daemon fills with the turn's tool count. The widget's palettes are the family's two halves.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `app-shell`: Theme preference (families), App icon follows the theme (Match theme follows the family).
- `product-identity`: Product accent and agent colors (the accent's one state meaning).
- `app-session-list`: Flat list with filter chips, Header and machine line, Row anatomy, Waiting strip, Collapsing header on scroll.
- `live-status`: Live status content (colors, Dynamic Island symbols and the waving mark), Live status protocol (`steps`).
- `home-widgets`: iOS widgets, Android widgets (state colors).
- `subagents`: Nesting in the app, Subagent outcome and badges (running is neutral).

## Impact

- `packages/protocol`: optional `steps` in `LiveStatusProps` (default 0, older senders interoperate).
- `apps/daemon`: `liveProps` fills `steps` from the turn's tool count.
- `apps/mobile`: `core/theme` (families, migration, no native scheme override), Settings (Appearance, App icon), session list (state pill, row, header), waiting strip, permission cards, notices, subagents, workflows, widgets, Live Activity, `scripts/icons.mts` and `app.config.ts` (new template images in the widget extension's catalog: the mark with one, two and three waves, and the three state symbols). The new images are native assets: the Dynamic Island part needs a store build, the rest ships over the air.
- i18n in pt-BR, en-US and es-ES; ADR-0010 accepted; the prototype page stays in `docs/design/identity/`.
