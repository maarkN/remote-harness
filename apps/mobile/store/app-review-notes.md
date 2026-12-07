# App Review notes (App Store)

Answer to the *Guideline 2.1 - Information Needed* request of the first App Store submission (v1.5.0, 2026-12). UI labels checked against the `v1.5.0` tag. Paste the text below into App Store Connect → the version → **App Review Information → Notes** (4,000 characters at most), and attach the screen recording there too. `app-access.md` stays the shorter text for Google Play's *App access*.

Before pasting:

- Fill in `[MODEL]`, `[iOS VERSION]` and `[VIDEO LINK]`. The recording must be made on a physical device with the latest iOS (Settings > General > Software Update).
- Check that China mainland is unchecked in *Pricing and Availability* (see `.annotations/apps-stores/store-compliance.md`). Otherwise, remove the last sentence of item 5.
- The text below has 3,795 characters with the placeholders (at most 3,900, checked by `scripts/app-review-notes.test.ts`). After filling them in, copy it and count again with `pbpaste | wc -m`.

```text
1. SCREEN RECORDING
iPhone [MODEL], iOS [iOS VERSION]: [VIDEO LINK] (also attached). From launch: pairing, sessions, a permission request, a prompt, the Lock Screen, hands-free mode with the screen locked, Settings and the demo.
- No accounts: no registration, login or deletion. The phone pairs with the user's own computer through a one-time QR code; Settings > Computers > Forget deletes the pairing.
- No user-generated content shared between people: each user sees only their own computer's sessions.
- No paid content: free, with no in-app purchases, subscriptions or ads.

2. PURPOSE AND AUDIENCE
For software developers who run command-line coding agents (Claude Code, Codex, Gemini CLI, Kimi CLI, Qwen Code) on their own computer. These agents work for long stretches and stop to ask permission. Without the app, the developer must stay at the desk to answer; with it, they follow sessions from an iPhone or iPad, answer permission requests, send the next instruction and get notified when a session needs them. It is not a remote desktop: a program on the computer sends structured session data and the app shows it with native views.

3. SETUP AND ACCESS
No credentials needed.
a) Without a computer: tap "Try the demo" on the first screen. It shows a fictional computer, offline:
 1. The list shows sessions waiting, running, idle and ended.
 2. "Rate limit the login endpoint": tool calls; allow or deny the pending request.
 3. "Dark mode toggle in settings": its menu opens the terminal, subagents and changes.
 4. Send a prompt: a sample reply appears.
 5. Settings: computer, devices, permission rules, approval log.
 "Leave Demo" in the banner exits.
b) With a computer (macOS, Linux or Windows with Claude Code or Codex): run curl -fsSL https://remoteharness.app/install | bash, then tap "Scan the QR Code" and scan the code it shows. Codes are single-use and expire in 5 minutes, so we cannot include one; the recording shows this flow.
Background audio is used only by hands-free mode: it reads answers and permission requests aloud and listens for the spoken reply, also with the screen locked; the Now Playing card on the Lock Screen stops it.

4. EXTERNAL SERVICES
The app calls no AI service and never receives AI credentials.
- The user's computer, running our open-source program (github.com/maarkN/remote-harness). The agents run there with the user's own accounts (Anthropic, OpenAI, Google, Moonshot AI, Alibaba Cloud, or OpenRouter).
- Connection relay (relay.remoteharness.app), ours: used away from the computer's network; forwards end-to-end encrypted traffic (Noise protocol) that it cannot read. Users can host their own.
- Push: Apple Push Notification service through Firebase Cloud Messaging, from our push relay (push.remoteharness.app: Firebase Cloud Functions, Cloudflare Workers, Firebase App Check). Never the conversation.
- Firebase Crashlytics and Performance Monitoring, only if turned on in Settings; never session content.
- remoteharness.app: docs, privacy policy, app updates, "Report a Problem" (only when the user taps Send).
- Apple's Speech framework (on device by default) and Siri.

5. REGIONAL DIFFERENCES
Same features in every region where the app is available, in English, Portuguese and Spanish. Not distributed in China mainland.

6. REGULATED INDUSTRIES AND THIRD-PARTY MATERIAL
Not a regulated industry; no payments, health or financial data. The app works with developer tools that the user installs and signs in to on their own computer, through their documented extension points (such as Claude Code hooks) and tmux; it uses no third-party API or credentials. Product names only say which tools it works with. Remote Harness is independent, not affiliated with or endorsed by Anthropic, OpenAI, Google, Moonshot AI or Alibaba.
```

## Recording shot list

One continuous take on a physical iPhone with the latest iOS, screen recording from Control Center, about 3 to 5 minutes. Start with the app deleted and reinstalled from TestFlight, so the first screen and the permission prompts appear. Film the computer's screen with another camera, or cut to a Mac screen recording, for the pairing step.

1. Home Screen → tap Remote Harness: the launch and the first screen ("Try the demo", "First time? Set up your computer").
2. Set up your computer: the guide, then the installer on the computer showing the QR code.
3. Scan the QR code → the camera prompt appears in context → type the confirmation code the computer shows → paired.
4. Notification prompt (when the app asks for it), then the session list with a real session.
5. Open a session: the conversation updating live, a tool call, a diff.
6. On the computer, make the agent ask for a permission (for example, a command not yet allowed) → the push notification → Allow in the app → the agent continues.
7. Send a prompt from the composer, with dictation.
8. Lock the iPhone: the live status on the Lock Screen and the Dynamic Island.
9. Turn on hands-free, lock the screen: an answer read aloud, a spoken reply, then stop from the Now Playing card. This is the feature that uses background audio, so it must be in the video.
10. Settings: the computer, the paired devices, permission rules, error reports (off by default), Privacy Policy, Computers > Forget.
11. Leave, reinstall or use a second device to show "Try the demo" and the banner, then "Leave Demo".
