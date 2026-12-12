---
title: How it compares
description: Remote Harness next to Claude Code's Remote Control and to SSH with tmux. Which agents, which account, what carries the session, notifications, and when another option fits better.
---

Remote Harness is one of several ways to reach a coding agent from your phone. This page sets it next to the two a Claude Code user already has: **Remote Control**, which is part of Claude Code, and an **SSH client with tmux**.

Every statement about Remote Control links the part of Anthropic's documentation it comes from, and [Sources](#sources) gives the day it was read. Products change: follow the links for what is true today.

## Side by side

| | Remote Harness | Remote Control | SSH client with tmux |
| --- | --- | --- | --- |
| **Agents** | Claude Code, Codex CLI, Gemini CLI, Kimi CLI and Qwen Code, and Claude Code through OpenRouter. | Claude Code sessions ([overview](https://code.claude.com/docs/en/remote-control)). Not with Amazon Bedrock, Google Cloud's Agent Platform or Microsoft Foundry, nor when `ANTHROPIC_BASE_URL` points at another host, such as an LLM gateway ([requirements](https://code.claude.com/docs/en/remote-control#requirements)). | Anything that runs in a terminal. |
| **Account** | None of its own. Each agent keeps the login it already has on the computer. | A Pro, Max, Ultra, Team or Enterprise plan, signed in through claude.ai. API keys are not supported ([requirements](https://code.claude.com/docs/en/remote-control#requirements)). | An SSH login on the computer. |
| **What carries the session, and who can read it** | The direct path at home, the connection relay elsewhere. It is encrypted end to end between the phone and the daemon: the relay forwards what it cannot read, and no server stores the session. | The Anthropic API, over TLS. While connected, the transcript (your messages, Claude's responses and tool activity) is stored on Anthropic's servers ([connection and security](https://code.claude.com/docs/en/remote-control#connection-and-security)). | SSH, encrypted between the phone and the computer. The computer has to be reachable: the same network, a VPN or a forwarded port. |
| **Notifications** | A push when a session needs a permission, asks a question or finishes a turn. It goes only to the phones you paired and never carries the content. You can mute a profile or a session, and answer a permission request on the notification. | A push when a long-running task finishes or Claude needs a decision, through the Claude app. Two on/off switches, with no per-event configuration ([mobile push notifications](https://code.claude.com/docs/en/remote-control#mobile-push-notifications)). | None. |
| **On the phone** | The Remote Harness app for iOS and Android: the sessions of every profile in one list, the conversation, the permission requests and the raw terminal. | claude.ai/code in a browser, or the Claude app for iOS and Android ([connect from another device](https://code.claude.com/docs/en/remote-control#connect-from-another-device)). It shows the conversation as it happens and a diff of your changes ([what connected devices see](https://code.claude.com/docs/en/remote-control#what-connected-devices-see)). | A terminal app: the agent's own interface, typed on the phone's keyboard. |

With any of the three the session runs on your own computer, which has to stay on (for Remote Control, see [its overview](https://code.claude.com/docs/en/remote-control)), and the agent still talks to its own model provider, as it does when you sit at the computer. The table is about the way between the computer and the phone.

The table keeps to rows where both sides have a source. Remote Harness also:

- shows every profile of a computer in one list, such as two Claude Code accounts and a Codex profile ([Profiles and OpenRouter](/en/docs/using-the-app/#profiles-and-openrouter)), and pairs with more than one computer ([Session list](/en/docs/using-the-app/#session-list));
- is open source under the MIT license, and the connection relay can be your own ([Self-hosting the connection relay](/en/docs/daemon/#self-hosting-the-connection-relay)).

## Other apps for coding agents

Other apps also put a coding agent on a phone. This page does not list them or compare their features, because such a table would soon be out of date. These are the questions that tell them apart, with the answers for Remote Harness:

- **Where does the session run?** On your own computer, in tmux.
- **Who can read it on the way to the phone?** Nobody. It is encrypted end to end, and the connection relay only forwards what it cannot read: see [Security & privacy](/en/docs/security/).
- **What account does it ask for?** None of its own.
- **Which agents does it drive?** Claude Code, Codex CLI, Gemini CLI, Kimi CLI and Qwen Code.
- **Can you read the code and run every part yourself?** Yes. The code is MIT-licensed, the connection relay can be your own, and push can go through your own Firebase project.

## When another option fits better

- **Remote Control**, if you only run Claude Code, on one of the plans above, and want nothing more installed on the computer. It is part of Claude Code: you turn it on with `/remote-control` and open the session at claude.ai/code or in the Claude app ([start a Remote Control session](https://code.claude.com/docs/en/remote-control#start-a-remote-control-session)).
- **An SSH client with tmux**, if you want a full terminal and already have a way in: a VPN, or you never leave the computer's network. There is nothing to install beyond SSH.

Remote Harness fits when you run more than one agent or account, want an app made for a phone with notifications you can answer, and want the way to the phone encrypted end to end with nothing stored in between.

## Sources

What this page says about Remote Control comes from Anthropic's documentation, [Remote Control](https://code.claude.com/docs/en/remote-control), read on 2026-12-12. Remote Harness is an independent project, not affiliated with Anthropic.
