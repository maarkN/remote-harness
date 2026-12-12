---
title: Use Codex CLI from your phone
description: Follow and drive OpenAI Codex CLI sessions that run on your own computer from an iPhone or an Android phone. Add a Codex profile, trust its hooks, and see what works from the phone.
---

Remote Harness drives Codex CLI as it drives Claude Code: the session runs in tmux on your computer, and the phone shows it. This guide adds Codex to a computer where Remote Harness is already installed and paired.

Starting from nothing? Do steps 1 and 2 of [Use Claude Code from your phone](/en/docs/claude-code-on-your-phone/) first. The setup they run offers your Codex folder when Codex has used it, and then you can go straight to step 2 here.

## 1. Add a Codex profile

A profile tells the daemon which agent to run and where its files are. Run the setup again, and choose `~/.codex` when it offers it:

```bash
remote-harness setup
```

By hand, the entry goes in `profiles` of `~/.remote-harness/config.json`:

```json
{ "id": "cdx", "name": "Codex", "configDir": "~/.codex", "color": "#2FBF8F", "agent": "codex" }
```

Then write its launcher and its hooks:

```bash
remote-harness install
```

The daemon reads the file when it starts, so restart it from the tray, or with `remote-harness service install`.

`id` is the alias you will type. The other keys, and what the install writes in the Codex folder, are in [Codex profiles](/en/docs/daemon/#codex-profiles) and [Configuration file](/en/docs/daemon/#configuration-file).

## 2. Trust the hooks in Codex

Codex asks once before it runs hooks it has not seen. Open `codex` and choose **Trust all and continue** when it asks, or review them with `/hooks`. Until you do, Codex sessions are listed read-only on the phone and approvals stay in the terminal.

## 3. Open a session

Open a new terminal. In your project's folder, run the alias where you would run `codex`:

```bash
cdx
```

The session appears in the app with the green `cx` badge.

## What works, and what differs

Like Claude Code: the session list, the conversation, prompts with photos, starting and resuming sessions from the phone, push notifications, the live status, and approvals with **Allow** and **Deny**.

What differs:

- There is no **Always**, because Codex hooks cannot add rules.
- In place of the mode chip, a session shows Codex's permission profile. The phone switches between read only and workspace; full access is set in the terminal only.

The complete list is in [Codex profiles](/en/docs/daemon/#codex-profiles). Where approvals show up on the phone is in [Approve Claude Code permission requests from your phone](/en/docs/claude-code-permissions-on-your-phone/).

If the sessions stay read-only, run `remote-harness doctor`. It checks that `codex` is on the `PATH` and that the hooks are installed.
