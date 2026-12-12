---
title: Approve Claude Code permission requests from your phone
description: Answer Claude Code's permission requests from an iPhone or an Android phone. The notification with Allow and Deny, the lock screen, the widget, your voice and always-allow rules.
---

Claude Code stops and asks before it runs a command or edits a file it has no rule for, and a long task waits there until someone answers. With Remote Harness the request reaches your phone, and you answer it without going back to the computer.

This guide assumes the phone is paired and the session was started with your alias. [Use Claude Code from your phone](/en/docs/claude-code-on-your-phone/) covers both.

## Where the request shows up

A request shows up in each of these places. Answer it in whichever is at hand:

- **A notification** with **Allow** and **Deny**. Where your phone shows no buttons, tap the notification and answer in the app. See [Notifications and mute](/en/docs/using-the-app/#notifications-and-mute).
- **The lock screen.** On iOS, the session's Live Activity gains Allow and Deny while a request waits. See [Live status](/en/docs/using-the-app/#live-status).
- **The app.** The session list has a **Waiting for you** strip on top with Allow, Always and Deny, and the session shows the tool and the command or file it asks about. See [Permissions](/en/docs/using-the-app/#permissions).
- **The Sessions widget**, with Deny and Allow for the oldest request. It works with the app closed. See [Widgets](/en/docs/using-the-app/#widgets).
- **Your voice.** With hands-free on, the app reads the request aloud and you say "allow" or "deny". See [Hands-free](/en/docs/using-the-app/#hands-free).

The terminal on the computer keeps working too. The daemon holds the request for the phone for a few minutes, then lets Claude Code's own dialog take over, so an unanswered request never blocks the session for good.

## Allow, Deny or Always

**Allow** and **Deny** answer this one request. **Always** also writes a rule in Claude Code's own settings, for the project or for your user, exactly as the terminal dialog would.

Settings → Permissions → **Rules** lists the always-allow rules of the computer, and a rule created from the phone can be undone there. **Activity** shows what each device allowed and denied in the last 30 days. Both are described in [Permissions](/en/docs/using-the-app/#permissions).

## Fewer requests, still your decision

The **mode** chip of a session switches Claude Code's permission mode: default, accept edits, plan and auto. The app never offers "bypass permissions", so from the phone an agent runs unsupervised only as far as these modes allow.

## What the notification carries

A push notification carries a title, the profile and the session id. The live status adds the session's name and folder and the current step, as a tool and a short target such as a file's base name or a command's program. Neither carries the conversation.

The request itself, and your answer, travel over the connection that the phone and the computer encrypt end to end. See [What leaves your machine](/en/docs/security/#what-leaves-your-machine).

## The other agents

Requests from Codex CLI, Gemini CLI, Kimi CLI and Qwen Code reach the phone the same way, with **Allow** and **Deny**. None of them has **Always**, and each differs in the modes it can switch. The details are in each agent's section of the daemon page: [Codex](/en/docs/daemon/#codex-profiles), [Gemini CLI](/en/docs/daemon/#gemini-cli-profiles), [Kimi CLI](/en/docs/daemon/#kimi-cli-profiles) and [Qwen Code](/en/docs/daemon/#qwen-code-profiles).

## If no notification arrives

Check that the app may send notifications, and that the profile or the session is not muted. See [Push does not arrive](/en/docs/troubleshooting/#push-does-not-arrive).
