# Remote Harness

A personal phone app that follows and controls Claude Code (and other agent) sessions running in tmux on the user's computer, through a daemon on that computer.

## Language

### Connectivity

**Computer**:
A machine (macOS, Linux or WSL) where agent sessions run and a daemon is installed. The app can be paired with several; each is shown by its machine name (the alias chosen in the app, else the host name).
_Avoid_: machine (except in "machine name"), host, desktop

**Daemon**:
The background process on a computer that watches its agent sessions and is the only thing the app talks to.
_Avoid_: server, agent, backend

**Device**:
A phone or tablet running the app, with its own key pair, paired with one or more daemons and revocable on its own.
_Avoid_: client, phone (when tablets are meant too)

**Pairing**:
Establishing mutual trust between a device and a daemon by scanning a one-time, short-lived pairing code.
_Avoid_: login, registration

**Pairing code**:
The QR (or link) a daemon shows to pair one new device; it is single-use and expires within minutes.
_Avoid_: token, pairing link (as a long-lived credential)

**Confirmation code**:
The short code a daemon shows once a device presents a pairing code, and that the user types on that device to complete the pairing; it never travels in the pairing code.
_Avoid_: PIN, OTP, verification code

**Direct path**:
A connection from a device to a daemon over an address the daemon advertised, without the connection relay.
_Avoid_: LAN mode, local connection

**Relay path**:
A connection from a device to a daemon through the connection relay; always available when both are online.
_Avoid_: cloud mode, remote mode

**Connection relay**:
A server, hosted by the project by default or self-hosted, that forwards end-to-end encrypted traffic between the app and a daemon when they cannot reach each other directly. It can never read session content.
_Avoid_: relay (alone, when the push relay could be meant), tunnel, bridge, proxy

**Home relay**:
The one connection relay a daemon has chosen to stay connected to, announced to its devices; devices reach the daemon's relay path through it.
_Avoid_: region, default relay

**History cache**:
A device's encrypted, read-only copy of a computer's conversations, synced forward from the daemon, which stays the source of truth.
_Avoid_: offline mode, local database, outbox

**Push relay**:
The project-hosted service that delivers push notifications on behalf of daemons that have no push credentials of their own. It carries notifications only, never a session's traffic.
_Avoid_: relay (alone, when the connection relay could be meant)

### Sessions

**Profile**:
One way of running an agent on a computer: its config folder (for Claude Code, its own `CLAUDE_CONFIG_DIR`, with its own login, settings, skills and history), the alias that launches it inside tmux and, optionally, a model provider. A computer has one or more; every session belongs to one.
_Avoid_: account (when the folder is meant, not the login), instance

**Profile picker**:
The optional `rhnss` command, next to the launchers, that lists the profiles, asks which one to start and runs its launcher with the same arguments: one entry point when a computer has several profiles.
_Avoid_: menu, profile selector

**Remote Harness tmux server**:
The tmux server of its own (`tmux -L remote-harness`, started with a generated config) where the launchers open agent sessions and the daemon drives them, apart from the user's default tmux server and their `tmux.conf`. `remote-harness tmux` reaches it.
_Avoid_: shared tmux session, default server (for ours), the user's tmux (for ours)

**Terminal window**:
A window on the computer, opened from the macOS tray, that shows one session's tmux pane live like the app's Terminal tab and types into the session what is typed in it; one per session.
_Avoid_: tmux window (that is tmux's own), session window, external terminal (the terminal app "Open in terminal (tmux)" uses)

### Permissions

**Always-allow rule**:
A permission rule in an agent's settings that approves matching tool calls without asking again.
_Avoid_: permanent permission, whitelist

**App-created rule**:
An always-allow rule written because a device answered "allow always"; the daemon remembers it and any device can undo it.
_Avoid_: phone rule

**Hand-written rule**:
An always-allow rule the user wrote on the computer; devices see it and may delete it only from settings, never edit it.
_Avoid_: manual rule, user rule

**Approval log**:
The daemon's record of every Allow and Deny answered from a device: which device, session, tool and short sanitized target, and when; never the tool input.
_Avoid_: audit trail, history (that is the history cache)

**Permission profile**:
What a Codex session may touch without asking (read only, workspace, full access, or a profile the user named), shown in place of Claude Code's permission mode; the app switches only between read only and workspace.
_Avoid_: sandbox mode, Codex mode

### Appearance

**Theme family**:
What the user picks in Appearance: a pair of palettes, one for the phone's dark mode and one for its light mode (Remote Harness, Catppuccin, Dracula); the phone, never the app, decides which half shows.
_Avoid_: theme (for the pair), dark theme / light theme (for the choice)

**Waiting for you**:
A session that needs the user (a permission, a question, a plan, or input): the only session state drawn in the theme's accent.
_Avoid_: pending (that is a permission request), blocked, paused
