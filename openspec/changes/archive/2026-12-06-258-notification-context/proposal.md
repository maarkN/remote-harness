## Why

The permission notification says only "Permission pending" and the profile name, yet it offers Allow with Face ID: with several sessions there is no way to tell which one asks or for what. iPhones with a Live Activity for the session also get a plain push for the same change, a permission that blocks a session waits behind Focus and the scheduled summary like any notification, hidden previews read "Notification", the actions have no icons and nothing groups a session's notifications (#662, part of the HIG review #640). HIG `notifications.md` › Content: "take advantage of the prominent notification title area to provide useful information" / "Provide generically descriptive text to display when notification previews aren't available"; `live-activities.md`: "don't use push notifications alongside Live Activities for the same updates"; `managing-notifications.md`: "Use the Time Sensitive interruption level only for notifications that are relevant in the moment".

## What Changes

- The daemon marks session pushes `mutable-content` and groups them by session (`thread-id` = session id). The payload keeps today's generic title, profile name and identifiers: nothing new travels.
- A Notification Service Extension (new iOS target, in the App Group) rewrites a session push from data the phone already has: the session title as the title, the original title ("Permission pending") as the subtitle and, for a tool permission, the tool with its short target ("Bash · pnpm test") as the body. Without local data it leaves the push as it is.
- The app keeps that local data, the notification context, in the App Group: per paired computer, the titles of its sessions and the short target of its pending tool permissions, cut by the fixed table the daemon uses for the live status (moved to `@remote-harness/protocol`), refreshed whenever the app (or a widget refresh in the background) gets the session list.
- iPhones whose session has a registered Live Activity get no plain push for a finished turn, a waiting session or a permission request: the activity update for that change carries the alert and the sound instead.
- Permission, question and plan pushes are Time Sensitive (with the entitlement); a scheduled prompt that ran is Passive.
- The Allow / Deny actions get `checkmark` / `xmark` symbols (patch of `expo-notifications`), and every app category gets a translated preview placeholder for hidden previews.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `push-notifications`: "Push delivery" (Time Sensitive / Passive, thread per session, no plain push the Live Activity already shows), "Content-free payload" (rewritten on the phone from local data only), "Deep link and actions" (action symbols, preview placeholder).
- `live-status`: "Live status updates" (the waiting and done updates alert on iOS).

## Impact

- Daemon: `features/push` (payload fields, interruption level, skip for iPhones with an activity), `features/live-status` (alert on waiting/done, `shows(sessionId, token)`), `main.ts` wiring; tests.
- Protocol: `tool-target.ts` (the short-target table moved from the daemon's live status, with its tests).
- App: `src/features/push` (notification context, category options), `modules/notification-context` (native writer to the App Group + the extension's Swift), `app.config.ts` (extension target, entitlement), i18n catalogs.
- `patches/expo-notifications@57.0.23.patch` (action icons). Native changes reach phones with the next store build; the context writer is a no-op on older builds.
- No new push relay or WebSocket messages.
