<div align="center">

<img src="docs/brand/og.png" width="720" alt="Remote Harness: follow and drive your coding agents from your phone" />

# Remote Harness

**Follow and drive your coding agents — Claude Code, Codex CLI, Gemini CLI, Kimi CLI and Qwen Code — running on your Mac, Linux or Windows (WSL) computer, from your iPhone or Android phone.**

Read the conversation as it happens, approve permission requests, send the next prompt and start new sessions, with a push notification when an agent needs you.<br/>Open source and self-hosted: a small daemon on your computer, a native app on your phone, an end-to-end encrypted link in between. No account, no VPN, no port to open.

[![Release](https://img.shields.io/github/v/release/maarkN/remote-harness?include_prereleases&label=release&color=E8A33D)](https://github.com/maarkN/remote-harness/releases)
[![License: MIT](https://img.shields.io/badge/license-MIT-D97757.svg)](LICENSE)
![Platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux%20%7C%20WSL%20%2B%20iOS%20%7C%20Android-161616.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6.svg)
![Expo SDK 57](https://img.shields.io/badge/Expo-SDK%2057-000020.svg)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-98C379.svg)](CONTRIBUTING.md)

[Documentation](https://remoteharness.app/docs/) · [Português](README.pt-BR.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md)

</div>

<p align="center">
  <img src="docs/screenshots/sessions.png" width="24%" alt="Session list with a session waiting for you" />
  <img src="docs/screenshots/conversation.png" width="24%" alt="Conversation with the model and context line" />
  <img src="docs/screenshots/permission.png" width="24%" alt="Permission request" />
  <img src="docs/screenshots/terminal.png" width="24%" alt="Raw terminal" />
</p>
<p align="center">
  <img src="docs/screenshots/new-session.png" width="24%" alt="New session" />
  <img src="docs/screenshots/settings.png" width="24%" alt="Settings" />
  <img src="docs/screenshots/tablet.png" width="44%" alt="Tablet with the session sidebar, the conversation and the inspector" />
</p>

---

## Quick start

**1. On the computer** (macOS, Linux or WSL2), one line installs the daemon and opens a guided setup that finds your Claude Code accounts, asks the alias of each one, installs the hooks and the background service, and shows the pairing QR code:

```bash
curl -fsSL https://remoteharness.app/install | bash     # macOS and Linux
irm https://remoteharness.app/install | iex             # Windows PowerShell (installs WSL2 if needed)
```

**2. On the phone**, install the app from [TestFlight](https://testflight.apple.com/join/Vkh3K19G) (iOS and iPadOS) or [Google Play testing](https://play.google.com/apps/test/com.alvyntech.remoteharness/10) (Android), and scan the code.

**3. Run your alias** (for example `work`) instead of `claude`. The session shows up on the phone, fully controllable.

Everything else is in the [documentation](#documentation).

## Why

Coding agents are at their best on long, autonomous tasks — which is exactly when you walk away from the desk. Then the agent stops to ask for permission to run `pnpm test`, or finishes and waits for the next prompt, and the whole task sits there until you are back.

The remote options that come with the tools did not fit a real setup:

- **They notify every device on the account**, including ones that should never receive anything.
- **They work with one account and one agent at a time.** Many of us run two Claude Code logins on the same computer (personal and work, via `CLAUDE_CONFIG_DIR`), plus Codex or Gemini CLI on some projects, and want a single view of all of them.
- **There is no public API to attach to a live interactive session** from another process.
- **Nothing in between should be able to read your sessions**, and nothing should require an account, a VPN or a port opened on the router.

Remote Harness solves this with tools you already trust: sessions run inside **tmux**, each agent reports what happens through its own **hooks** (Claude Code, Codex CLI, Gemini CLI, Kimi CLI and Qwen Code), and a local **daemon** bridges both to the phone — directly on your network, or through a **connection relay** that only forwards traffic encrypted end to end, so it cannot read a word of it.

## How it compares

| | Remote Harness | Claude Code's Remote Control | SSH client with tmux |
|---|---|---|---|
| **Agents** | Claude Code, Codex CLI, Gemini CLI, Kimi CLI, Qwen Code | Claude Code | Anything that runs in a terminal |
| **Account** | None of its own | A claude.ai plan; API keys are not supported | An SSH login on the computer |
| **What carries the session** | Direct at home, the connection relay elsewhere, encrypted end to end; no server stores it | The Anthropic API over TLS; the transcript is stored on Anthropic's servers while connected | SSH; the computer has to be reachable (same network, VPN or a forwarded port) |
| **Notifications** | Push to the phones you paired, never with the content; answer a permission request on the notification | Push through the Claude app; two on/off switches | None |

The [comparison page](https://remoteharness.app/docs/compare/) has the source of each statement about Remote Control, the day it was read, and when another option fits better.

## Status

**1.x.** Releases are on [GitHub Releases](https://github.com/maarkN/remote-harness/releases); installed apps get their JavaScript over the air and the daemon updates itself. It is used every day by its authors, but expect rough edges and breaking changes between minor versions.

- **Computer:** macOS, Linux and Windows (WSL2), installed with one command and updated with `remote-harness update` (or automatically, from the menu bar).
- **Phone:** iOS/iPadOS and Android 10+. Install it from [TestFlight](https://testflight.apple.com/join/Vkh3K19G) or [Google Play (testing)](https://play.google.com/apps/test/com.alvyntech.remoteharness/10), take the Android APK from the releases, or build the app yourself ([getting started](https://remoteharness.app/docs/getting-started/#install-the-app)). Installed builds get JavaScript updates over the air.
- **Agents:** Claude Code (any number of accounts, also through OpenRouter), Codex CLI, Gemini CLI, Kimi CLI and Qwen Code.
- **Languages:** the app, the CLI, notifications and the [site](https://remoteharness.app) in English, Brazilian Portuguese and Spanish.

## What it does

| | |
|---|---|
| 📋 **One list, every profile** | Sessions from all your profiles (`~/.claude`, `~/.claude-work`, `~/.codex`, …), sorted by what moved last, with live state (running, waiting, idle) and a "waiting for you" strip on top. |
| 🤖 **Claude Code, Codex, Gemini CLI, Kimi CLI and Qwen Code** | Claude Code profiles — on your Anthropic accounts or [OpenRouter](https://openrouter.ai) models — Codex CLI, Gemini CLI, Kimi CLI and Qwen Code profiles side by side, each with its own launcher. |
| 💬 **Live conversation** | The same history you see on the computer: markdown, thinking, tool calls, diffs, results — streamed in real time and paginated. |
| ⌨️ **Send prompts** | Type into the very same process that is open on the computer, `Esc` and `Ctrl+C` included. Queue follow-ups while the agent works (or send now), keep a draft per session, dictate on-device and attach photos. |
| ✅ **Approve permissions** | Allow, deny or **always allow** (written as a rule by Claude Code itself, undoable in Settings → Permissions → Rules or with `remote-harness rules undo`); every answer from a device lands in the approval log (Settings → Permissions → Activity, `remote-harness approvals list`). Answer the agent's questions and approve its plans. |
| 🔀 **Switch permission mode** | Default, accept edits, plan, auto. `bypassPermissions` is intentionally never offered. |
| 🔎 **Autocomplete** | `@files` (git/ripgrep + fuzzy search) and every `/command` (built-ins, project, profile and plugins), with your recent ones first. |
| 🖥️ **Raw terminal** | An xterm.js view of the tmux pane for TUI menus and anything the structured view does not cover. |
| 🧩 **Subagents** | Follow subagents and background tasks of a session. |
| 🔍 **Search** | Filter sessions by title and folder, and search inside the conversations themselves; results saved on the phone show at once, even offline. |
| 🚀 **Start, resume, close** | Start a new session in any folder (with a folder picker and recents), resume a read-only one, and close it with a worktree clean-up that never discards work silently. |
| 🌿 **Shared checkout warning** | Each session shows its git branch; sessions working in the same checkout are flagged, and a new one can start in its own git worktree. |
| 🧾 **Review changes and ship** | See the files of a session's checkout that differ from `HEAD`, with their diffs, then commit (the message can be generated), push and open a pull request, all from the phone. |
| ⏰ **Scheduled prompts** | The computer sends a prompt by its own clock, once or on the weekdays you pick, to an open session or a new one, with the app closed. |
| ▶️ **Run a command** | Run a shell command in the session's folder and watch its output, like Claude Code's `!`. Off until you run `remote-harness commands on`, and confirmed every time. |
| 🔔 **Private push** | Notifications only to *your* registered phone, carrying no session content. Mute globally, per profile or per session. |
| ⏱️ **Live status** | While a session works, its state, step type, running tasks and elapsed time show on the lock screen and in the Dynamic Island (iOS Live Activity) or in a silent notification (Android). |
| 🧩 **Widgets** | Home Screen and Lock Screen widgets (iOS) and home screen widgets (Android): sessions waiting for you, sessions working, usage limits, and Allow / Deny for the oldest pending permission with the app closed. |
| 🎙️ **Hands-free and voice assistants** | Hands-free mode reads answers and permission requests aloud and takes "allow", "deny" or a dictated reply. Siri, Shortcuts and Google Assistant can reply to a session, answer the pending permission and tell you what is waiting. |
| 💻 **Several computers** | Pair one phone with more than one computer and switch between them; notifications keep arriving from all of them. |
| 📱 **Phone and iPad** | Five themes (dark, light, Dracula, Mocha, Latte), an iPad layout with a session sidebar and inspector, and hardware keyboard shortcuts. |
| 🔄 **Menu bar and updates** | A menu bar / tray icon on the computer with the daemon's status and updates; the phone can update the computer too. |
| 🧯 **Error reports** | Opt-in crash and error reports, scrubbed of anything from your sessions, and a "Report a problem" screen. |

## How it works

```
┌──────────────┐ WebSocket: direct or relay  ┌─────────────────────────────────┐
│  phone app   │ ◄─────────────────────────► │ remote-harness daemon (computer)│
│ iOS / Android│   Noise, end to end (E2E)   │  ├─ tmux: send-keys / capture   │
└──────▲───────┘                             │  ├─ tails transcript .jsonl     │
       │ push (FCM, no content)              │  └─ HTTP hooks on 127.0.0.1     │
       └─────────────────────────────────────┤                                 │
                                             └───────────────┬─────────────────┘
                                                             │ hooks
                                          ┌──────────────────┴──────────────────┐
                                          │ tmux server "remote-harness"        │
                                          │  ├─ pessoal  → ~/.claude            │
                                          │  └─ trabalho → CLAUDE_CONFIG_DIR=…  │
                                          └─────────────────────────────────────┘
```

1. You start Claude Code with a tiny launcher (one per account, named by you, e.g. `pessoal`, `trabalho`) that runs it inside a tmux window, on a tmux server of Remote Harness's own (`remote-harness tmux` attaches to it), so your own tmux and its config are left alone.
2. Claude Code's HTTP hooks tell the daemon when a session starts, stops, needs permission or gets a prompt. A small status line wrapper also forwards the model, effort, context usage and usage limits — and then runs your own status line, so the terminal looks the same.
3. The daemon tails the session transcript, reads the tmux pane, and serves everything to the app over a WebSocket encrypted end to end: directly on your network, or through the connection relay, which only forwards ciphertext.
4. Prompts and keys go back through tmux; permission answers go back through the pending hook request.

Sessions started with plain `claude` (outside tmux) still show up — read-only — and can be resumed from the phone.

**Codex CLI** works the same way through its own command hooks (`<CODEX_HOME>/hooks.json`) and session rollouts: start, resume, prompts, Allow/Deny on permission requests and the conversation, without worktrees or "always allow" rules.

**Gemini CLI** reports through its own hooks in `settings.json` (in folders it trusts) and its session files under `~/.gemini/tmp/`. Its hooks cannot approve a tool, so Allow/Deny from the phone is typed into Gemini's own approval dialog in the tmux pane.

**Kimi CLI** reports through `[[hooks]]` tables in its `config.toml` and its `wire.jsonl` session files under `~/.kimi/sessions/`. It has no approval hook at all, so the daemon reads the tmux pane of a running Kimi session for its approval panel and types Allow/Deny into it.

**Qwen Code** works like Codex: command hooks in its `settings.json` (with Claude Code's event names), session transcripts under `~/.qwen/projects/`, and Allow/Deny through its own permission hook.

## Security model

The daemon is effectively a remote shell, so it is locked down by default: only paired devices get anything from the WebSocket (or `127.0.0.1` alone with an explicit `--dev`): every connection is encrypted end to end with the Noise protocol, with keys of each paired phone (single-use pairing codes) and of the daemon (in the OS secret store); the hooks endpoint listens only on `127.0.0.1` with a local secret; push carries no session content; `bypassPermissions` is never offered; and every edit to your files is merged, backed up, written atomically and reverted by `remote-harness uninstall`. The details are in [Security & privacy](https://remoteharness.app/docs/security/); report a vulnerability through [SECURITY.md](SECURITY.md).

## Documentation

The [quick start](#quick-start) above gets one computer and one phone talking. Everything else is in the [documentation](https://remoteharness.app/docs/), in English, Portuguese and Spanish:

| Topic | Where |
|---|---|
| Requirements, install on macOS, Linux and Windows (WSL2), install from a clone | [Getting started](https://remoteharness.app/docs/getting-started/) |
| Installing the app, pairing, the first session, updating | [Getting started](https://remoteharness.app/docs/getting-started/#install-the-app) |
| Session list, prompts, permissions, terminal, worktrees, live status, settings, iPad | [Using the app](https://remoteharness.app/docs/using-the-app/) |
| Notifications and mute | [Using the app](https://remoteharness.app/docs/using-the-app/#notifications-and-mute) |
| CLI commands, the config file (`~/.remote-harness/config.json`), OpenRouter and Codex profiles | [The daemon](https://remoteharness.app/docs/daemon/) |
| Background service, updates and channels, menu bar / tray icon, logs | [The daemon](https://remoteharness.app/docs/daemon/#background-service) |
| Running the daemon on a cloud server (AWS, DigitalOcean, GCP, Oracle): ports, firewalls, lingering, SSH | [Cloud server](https://remoteharness.app/docs/cloud-server/) |
| What leaves your machine, keys and pairing, your files, error reports | [Security & privacy](https://remoteharness.app/docs/security/) · [Privacy policy](https://remoteharness.app/docs/privacy/) |
| Linux service and lingering, WSL2 (systemd, logon task, networking), sleep, push, read-only sessions | [Troubleshooting](https://remoteharness.app/docs/troubleshooting/) |
| Uninstall: `remote-harness service uninstall`, then `remote-harness uninstall` | [The daemon](https://remoteharness.app/docs/daemon/#commands) |

## Tech stack

| Area | Tools |
|---|---|
| Monorepo | pnpm workspaces, Turborepo, TypeScript (strict), Biome, Vitest |
| Protocol | Zod schemas shared by daemon and app — single source of truth |
| Daemon | Node 24, `ws`, Fastify, Pino, Commander, execa, chokidar, fuzzysort, firebase-admin, tsup |
| App | Expo SDK 57, React Native, Expo Router, Zustand, TanStack Query, FlashList, react-native-marked, xterm.js (WebView), expo-secure-store, expo-camera, React Native Firebase |
| Site and services | Node and Vite (remoteharness.app in Docker behind Traefik), Firebase Cloud Functions (push relay), a Cloudflare Worker (relay address) |
| Planning | [OpenSpec](https://github.com/Fission-AI/OpenSpec) — every feature started as a numbered change with specs and tasks |

## Project structure

```
apps/daemon        Node daemon: WebSocket for the app, HTTP for hooks, tmux, transcripts, push
apps/mobile        Expo app (Expo Router, feature folders, terminal-style dark theme)
apps/web           remoteharness.app: landing, docs, installers, updates server, install links (Node in Docker)
apps/push-relay    Cloud Function that sends push for daemons without a service account
apps/push-edge     Cloudflare Worker on push.remoteharness.app in front of the push relay
apps/relay         Connection relay (Go): forwards end-to-end encrypted traffic it cannot read
packages/protocol  Zod schemas + types of the WebSocket protocol
openspec/          Specs and every archived change that built the project
.docs/             The original product requirements document (Portuguese, from when it was called Claude Remote)
```

Architecture and conventions are documented in [CLAUDE.md](CLAUDE.md).

## Development

```bash
pnpm install
pnpm check                                             # typecheck + tests + Biome across the monorepo
pnpm --filter @remote-harness/daemon dev start --dev    # daemon from source on 127.0.0.1
pnpm --filter @remote-harness/mobile ios               # app on the iOS simulator (android: emulator)
```

`make` lists the shortcuts. Building and signing the app, the Makefile targets and install links, Firebase for your own builds, the push relay, over-the-air updates and the website deploy are in [CONTRIBUTING.md → Building and releasing](CONTRIBUTING.md#building-and-releasing).

## Limitations

- The daemon runs on macOS, Linux and Windows through WSL2; the app runs on iOS and Android 10+, for now through TestFlight and Google Play testing (or your own build) until the public store listings are out. On Android the Allow/Deny buttons are not shown on the notification: tap it to answer in the app.
- Sessions must run inside tmux to be controllable; others are read-only until resumed.
- The computer must be awake. The service keeps it from idle-sleeping while sessions run (`remote-harness keep-awake`), but the app cannot wake a computer that already sleeps: Wake-on-LAN only works on the computer's own network, so it needs another always-on device there ([design notes](docs/design/remote-wake.md)).
- Permission-mode switching reads the Claude Code status line, so a TUI change may need a label update (they live in one tested table).
- Codex, Gemini CLI, Kimi CLI and Qwen Code permission requests offer Allow and Deny only; Gemini CLI sessions cannot start in a worktree or switch modes from the app, and a folder Gemini CLI does not trust runs no hooks (its sessions there stay read-only).
- Translations beyond English, Brazilian Portuguese and Spanish are welcome.

## Contributing

Issues and pull requests are welcome! Read [CONTRIBUTING.md](CONTRIBUTING.md) for the workflow (OpenSpec, Conventional Commits, `pnpm check`).

## License

[MIT](LICENSE) © Marco Filho

<sub>Remote Harness is an independent project and is not affiliated with, endorsed by or sponsored by Anthropic, OpenAI, Google, Moonshot AI or Alibaba Cloud. "Claude" and "Claude Code" are trademarks of Anthropic, PBC; "Codex" is a trademark of OpenAI; "Gemini" is a trademark of Google LLC; "Kimi" belongs to Moonshot AI; "Qwen" belongs to Alibaba Cloud.</sub>
