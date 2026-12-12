---
title: Use Claude Code from your phone
description: Follow and drive Claude Code sessions that run on your own computer from an iPhone or an Android phone. Install, pair, open a session with your alias, and see what the phone can do.
---

Claude Code keeps running in a terminal on your computer. Remote Harness puts that same session on your phone: you read the conversation as it happens, answer permission requests and send the next prompt. This guide goes from nothing installed to a session you drive from the phone.

## What you need

- A computer where Claude Code already works: macOS, Linux, or Windows through WSL2.
- An iPhone or iPad (iOS 17+) or an Android phone (Android 10+).

The installer adds what is missing on the computer. The full list is in [Requirements](/en/docs/getting-started/#requirements).

## 1. Install on the computer

On macOS or Linux:

```bash
curl -fsSL https://remoteharness.app/install | bash
```

On Windows, in PowerShell (it installs WSL2 when it is missing):

```powershell
irm https://remoteharness.app/install | iex
```

The installer ends in a guided setup. It finds your Claude Code accounts and asks an **alias** for each one: a short command, such as `work`, that you will type instead of `claude`. Then it installs the background service and shows a QR code.

The installer's options and the other ways to install are in [Install on the computer](/en/docs/getting-started/#install-on-the-computer).

## 2. Get the app and pair

Install the app on the phone from the links in [Install the app](/en/docs/getting-started/#install-the-app). Open it and scan the QR code the setup is showing. The computer then shows a 6-digit confirmation code: type it on the phone, and the two are paired.

If the QR code is gone, run `remote-harness pair` for a new one. Each code works once, for 5 minutes. What pairing does, and how to pair another phone, is in [Pair the phone](/en/docs/getting-started/#pair-the-phone).

## 3. Open a session with your alias

Open a new terminal, so that it finds the alias. In your project's folder, run the alias where you would run `claude`, with the same arguments:

```bash
work
```

Claude Code opens inside tmux, and the session appears in the app. A session started with plain `claude` appears too, but read-only: tap **Resume** in the app to reopen it inside tmux. What the alias does is in [Launchers and aliases](/en/docs/daemon/#launchers-and-aliases).

## What you can do from the phone

- **Read the conversation** as it happens: prompts, replies, tool calls and diffs. See [Conversation](/en/docs/using-the-app/#conversation).
- **Send prompts.** They are queued while Claude Code is busy, and `@` completes files and `/` completes commands. See [Sending prompts](/en/docs/using-the-app/#sending-prompts).
- **Answer permission requests**, in the app or on the notification. See [Approve Claude Code permission requests from your phone](/en/docs/claude-code-permissions-on-your-phone/).
- **Start, resume and close sessions** in any folder of the computer. See [Starting, resuming and closing sessions](/en/docs/using-the-app/#starting-resuming-and-closing-sessions).
- **Open the terminal itself**, for Claude Code's own menus. See [Raw terminal](/en/docs/using-the-app/#raw-terminal).

## Away from home

Nothing changes, and there is nothing to set up: no VPN and no port to open. At home the app reaches the computer directly. Elsewhere it goes through a connection relay, which forwards the traffic without being able to read it, because the phone and the computer encrypt it end to end.

If it connects at home but not elsewhere, see [The phone can't reach the computer away from home](/en/docs/troubleshooting/#the-phone-can-t-reach-the-computer-away-from-home).

## Limits

- **The computer has to be awake.** The app cannot wake it. The service keeps the computer from idle-sleeping while a session works, but a laptop still sleeps when its lid closes. See [The computer sleeps or locks](/en/docs/troubleshooting/#the-computer-sleeps-or-locks).
- **Sessions run in tmux**, started with your alias. Any other session is read-only until you resume it.
- **The app never offers "bypass permissions".** The modes it offers are in [Permissions](/en/docs/using-the-app/#permissions).

Each Claude Code account is a profile with its own alias, and all of them show in one list. For Codex CLI, see [Use Codex CLI from your phone](/en/docs/codex-on-your-phone/).
