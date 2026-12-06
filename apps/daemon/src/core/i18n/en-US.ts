/**
 * Reference catalog: its shape is the `Messages` type, and `pt-BR`/`es-ES` must match it.
 * Interpolation and plurals are functions. Product names (Claude Code, Remote Harness,
 * tmux) are never translated. Log messages are not here: logs stay in English.
 */
export const enUS = {
  cli: {
    description: 'Remote Harness daemon: follow and drive your coding agents from your phone',
    help: 'display help for command',
    version: 'output the version number',
    buildMissing: 'Build not found: run `pnpm --filter @remote-harness/daemon build`.',
    unsupportedPlatform: (platform: string, supported: string) =>
      `Unsupported system (${platform}). Remote Harness runs on ${supported}.`,
    start: {
      description: 'start the daemon',
      dev: 'listen on 127.0.0.1 only and stay off the connection relay',
      host: 'WebSocket listen address',
    },
    pair: {
      description: 'show a single-use pairing QR code (asks the running daemon)',
      notRunning:
        'The daemon is not running. Start it (`remote-harness service install` or `remote-harness start`) and run `remote-harness pair` again.',
      simulatorHint: (port: number) =>
        'To test locally (e.g. in the iOS simulator): `remote-harness start --dev`, then `remote-harness pair` and paste the link in the app' +
        ` (Android emulator: also \`adb reverse tcp:${port} tcp:${port}\`).`,
      scan: 'Scan it with the Remote Harness app. Do not share this code.',
      singleUse: (minutes: number) => `It pairs one phone and expires in ${minutes} minutes.`,
      waiting: 'Waiting for the phone to scan it… (Ctrl+C to stop waiting)',
      confirm: (code: string) =>
        `A device is pairing: enter ${code} on it. Not you? Ignore it: without this code nothing pairs.`,
      paired: 'Device paired.',
      locked:
        'Too many wrong codes: this pairing code no longer works. Run `remote-harness pair` for a new one.',
      expired: 'The pairing code expired. Run `remote-harness pair` for a new one.',
      lost: 'The daemon stopped answering; this pairing code may no longer work.',
    },
    setup: {
      description: 'wizard: choose accounts and aliases, install hooks and the service, pair the phone',
      yes: 'no questions: keep the config or use the accounts found',
      noService: 'do not install the background service',
      lang: (codes: string) => `language (${codes}); skips the question`,
      invalidLang: (value: string, codes: string) => `Unknown language "${value}". Use one of: ${codes}.`,
      interrupted:
        'Setup interrupted. Everything shown with ✓ is done; run `remote-harness setup` again whenever you like.',
    },
    provider: {
      description: 'model providers of the profiles (OpenRouter key)',
      key: 'store the provider key of a profile in the OS secret store (never in a file we write)',
      stdin: 'read the key from standard input instead of asking',
      prompt: (provider: string) => `${provider} API key:`,
      unknownProfile: (id: string) => `No profile "${id}" in the config.`,
      noProvider: (id: string) =>
        `Profile "${id}" has no provider. Add "provider": { "kind": "openrouter" } to it in config.json first.`,
      empty: 'No key given; nothing stored.',
      saved: (id: string, store: string) =>
        `Key of profile ${id} stored ${store}. New sessions of the profile use it.`,
    },
    commands: {
      description: 'show, allow (on) or forbid (off) running shell commands from the app in a session folder',
      state: (enabled: boolean) => `shell commands from the app: ${enabled ? 'on' : 'off'}`,
      warning: 'a paired phone can then run any command as you in a session folder (it asks before each one)',
      invalid: (value: string) => `"${value}" is not valid; use on or off`,
      applied: 'applied to the running daemon',
      notRunning: 'the daemon is not running; it applies at the next start',
    },
    terminal: {
      description: 'show or set where the tray opens sessions: window, auto or a terminal app',
      current: (label: string, isDefault: boolean) =>
        `sessions open in: ${label}${isDefault ? ' (default)' : ''}`,
      choices: (list: string) => `choices (✓ installed): ${list}`,
      invalid: (value: string, valid: string) => `"${value}" is not available here; use one of: ${valid}`,
      notInstalled: (label: string) =>
        `${label} is not installed: until it is, sessions open in the terminal app that is open`,
      applied: 'applied to the running daemon',
      notRunning: 'the daemon is not running; it applies at the next start',
    },
    keepAwake: {
      description: 'show or set when the computer is kept awake: off, sessions or always',
      modes: {
        off: 'off',
        sessions: 'while sessions are active (and 10 min after)',
        always: 'always, while the daemon runs',
      },
      current: (mode: string) => `keep awake: ${mode}`,
      holding: 'holding the computer awake now',
      notHolding: 'not holding it now',
      unavailable: (reason: string) => `the sleep helper is unavailable: ${reason}`,
      invalid: (value: string, valid: string) => `"${value}" is not a mode; use one of: ${valid}`,
      applied: 'applied to the running daemon',
      notRunning: 'the daemon is not running; it applies at the next start',
    },
    doctor: {
      description: 'check dependencies and configuration',
      notOnPath: 'not found in PATH',
      profile: (id: string, configDir: string) => `profile ${id} (${configDir})`,
      dirMissing: 'directory does not exist',
      relay: (url: string, ms: number | null) => `connection relay ${url}${ms === null ? '' : ` (${ms} ms)`}`,
      relayDown: 'does not answer from here: phones can only reach this computer directly',
      relayOff:
        'connection relay off (`"relay": "off"` in the config): phones reach this computer only directly',
      daemonRunning: 'daemon running',
      runStart: 'run `remote-harness start`',
      identity: (store: string) => `daemon identity ${store}`,
      tokenStores: {
        keychain: 'in the macOS Keychain',
        secretTool: 'in the Secret Service (secret-tool)',
        file: (path: string) => `in the file ${path} (0600)`,
      },
      providerKey: (id: string, provider: string) => `${provider} key for profile ${id}`,
      runProviderKey: (id: string) => `run \`remote-harness provider key ${id}\``,
      codexHooks: (id: string, path: string) => `Codex hooks for profile ${id} (${path})`,
      codexAccountWithoutProfile: (dir: string) =>
        `Codex account found at ${dir} without a profile. Run \`remote-harness setup\` to add it.`,
      geminiHooks: (id: string, path: string) => `Gemini CLI hooks for profile ${id} (${path})`,
      geminiAccountWithoutProfile: (dir: string) =>
        `Gemini CLI account found at ${dir} without a profile. Run \`remote-harness setup\` to add it.`,
      kimiHooks: (id: string, path: string) => `Kimi CLI hooks for profile ${id} (${path})`,
      kimiAccountWithoutProfile: (dir: string) =>
        `Kimi CLI account found at ${dir} without a profile. Run \`remote-harness setup\` to add it.`,
      qwenHooks: (id: string, path: string) => `Qwen Code hooks for profile ${id} (${path})`,
      qwenAccountWithoutProfile: (dir: string) =>
        `Qwen Code account found at ${dir} without a profile. Run \`remote-harness setup\` to add it.`,
      runInstall: 'run `remote-harness install`',
      hookCurlConfig: (path: string) => `hooks secret for curl in ${path} (0600)`,
      service: (name: string, detail: string) => `background service ${name} (${detail})`,
      serviceHint: 'optional: `remote-harness service install`',
      launcherNative: 'folder access prompts name "Remote Harness"',
      launcherScript: 'folder access prompts name "node" (no compiled launcher)',
      launcherHint:
        'install the Command Line Tools (`xcode-select --install`), then run `remote-harness service install`',
      fullDiskAccess: 'Full Disk Access',
      fullDiskAccessHint:
        'to avoid one prompt per folder, add "Remote Harness" under System Settings → Privacy & Security → Full Disk Access',
      accessibility: 'Accessibility / Automation',
      accessibilityHint: 'allow "Remote Harness" under System Settings → Privacy & Security → Automation',
      keychain: 'Keychain access',
      keychainHint: 'the secret store could not read back the daemon identity',
      linger: 'lingering (the service keeps running after logout)',
      lingerHint: 'run `loginctl enable-linger $USER`',
      keepAwake: (mode: string, state: string) => `keep awake: ${mode} (${state})`,
      keepAwakeHeld: 'held now',
      keepAwakeIdle: 'not needed now',
      keepAwakeFailed: (reason: string) => `the sleep helper failed: ${reason}`,
      lidNote: 'on a laptop, closing the lid still sleeps unless it is on power with an external display',
      devices: (platforms: string) => `phones registered for push: ${platforms}`,
      noDevices: 'no phone registered for push',
      noDevicesHint: 'open the app and allow notifications',
      pushMode: (mode: string) => `push: ${mode}`,
      noRelayGrant:
        'no phone has a relay grant: use an app build with the push relay, or save a Firebase service account',
    },
    tmux: {
      description:
        'run tmux on the Remote Harness tmux server (no arguments: attach to the launchers session)',
      args: 'tmux arguments, e.g. `ls` or `attach -t claude-remote`',
    },
    install: {
      description:
        'install launchers, PATH in ~/.zshrc / ~/.bashrc and hooks in the configured profiles (no questions)',
      openTerminal: (rc: string) =>
        `Open a new terminal (or \`source ${rc}\`) and use the launchers instead of \`claude\`.`,
    },
    uninstall: {
      description: 'remove launchers, the PATH block in ~/.zshrc / ~/.bashrc and the installed hooks',
      shellRemoved: (files: string) => `PATH block removed from ${files}`,
      hooksRemoved: (path: string) => `hooks removed from ${path}`,
    },
    service: {
      description: 'daemon as a background service (launchd on macOS, systemd on Linux)',
      install: 'install and start the background service (starts at login and restarts if it crashes)',
      loaded: (path: string) => `service installed: ${path}`,
      app: (path: string) => `app: ${path}`,
      logs: (path: string) => `logs in ${path}`,
      uninstall: 'stop and remove the background service',
      removed: 'service removed',
      status: 'show whether the service is loaded',
      notLoaded: 'not loaded',
      unavailable:
        'systemd user services are not available here (`systemctl --user` failed). Run `remote-harness start` whenever you want to use it (e.g. in a tmux window).',
      lingerHint:
        'Lingering is off: the service stops when you log out. To keep it running and start it at boot: `loginctl enable-linger $USER`',
      linger: (enabled: boolean): string =>
        enabled
          ? 'lingering on (keeps running after logout, starts at boot)'
          : 'lingering off (stops at logout)',
    },
    update: {
      description:
        'update to the latest version: build, refresh hooks and restart the service (no questions)',
      ref: 'branch or tag to install (default: the update channel)',
      older: (from: string, to: string) =>
        `This installs an older version (${from} → ${to}) because the update channel changed.`,
      force: 'rebuild even when already up to date',
      checking: (ref: string) => `Checking ${ref} for a new version`,
      notInstaller: (dir: string) =>
        `This is not the installer's copy (${dir}). In a development clone use \`git pull\` and \`pnpm --filter @remote-harness/daemon build\`.`,
      dirty: (dir: string) => `${dir} has local changes. Commit or discard them and run again.`,
      fetchFailed: (error: string) => `Could not fetch the new version: ${error}`,
      checkoutFailed: 'Could not switch to the new version.',
      rolledBack: (version: string) =>
        `Went back to ${version} and rebuilt it: the computer stays as it was.`,
      rollBackFailed: 'Could not go back to the previous version: run `remote-harness update` again.',
      upToDate: (version: string, commit: string) => `Already up to date (${version}, ${commit}).`,
      available: (version: string, commit: string) => `New version: ${version} (${commit})`,
      failed: 'Update failed (see above). The previous version keeps running until the next restart.',
      serviceRestarted: 'background service restarted',
      serviceNotInstalled: 'background service not installed (optional: `remote-harness service install`)',
      updated: (from: string, to: string) => `Remote Harness updated: ${from} → ${to}`,
      rebuilt: (version: string) => `Remote Harness ${version} rebuilt`,
    },
    updates: {
      description: 'update channel, automatic updates and the background check',
      status: 'show the version, channel and the last check',
      check: 'check for a new version now',
      channel: 'show or change the channel: main (stable) or development',
      auto: 'turn automatic updates on or off',
      current: (version: string, channel: string) => `Remote Harness ${version} · channel ${channel}`,
      autoState: (on: boolean): string => (on ? 'automatic updates on' : 'automatic updates off'),
      lastCheck: (when: string) => `last check: ${when}`,
      neverChecked: 'not checked yet',
      available: (version: string) => `new version available: ${version}`,
      older: (version: string) =>
        `the channel has an older version: ${version} (\`remote-harness update\` installs it)`,
      upToDate: 'up to date',
      channelSet: (channel: string) => `channel: ${channel}`,
      invalidValue: (value: string, list: string) => `Unknown value "${value}". Use one of: ${list}.`,
      invalidChannel: (value: string, list: string) => `Unknown channel "${value}". Use one of: ${list}.`,
      runUpdate: 'run `remote-harness update` to switch now',
      applied: 'applied to the running daemon',
      notRunning: 'the daemon is not running: it applies on the next start',
    },
    push: {
      description: 'push notifications: status, turn on or off, send a test',
      status: 'show how pushes are sent and to how many phones',
      on: 'send pushes (Firebase service account if present, else the push relay)',
      off: 'stop every push and live status update',
      test: 'send a test notification to every registered phone',
      modes: {
        firebase: (path: string) => `own Firebase (${path})`,
        relay: 'built-in push relay',
        off: 'off (config "push": "off")',
      },
      phones: (count: number) => (count === 1 ? '1 phone registered' : `${count} phones registered`),
      changed: (mode: string) => `push: ${mode}`,
      applied: 'applied to the running daemon',
      notRunning: 'the daemon is not running: it applies on the next start',
      testSent: (count: number) => (count === 1 ? 'test sent to 1 phone' : `test sent to ${count} phones`),
      testResult: {
        off: 'push is off (`remote-harness push on`)',
        unregistered: 'no phone registered: open the app and allow notifications',
        failed: 'sending failed: see the daemon logs',
      },
    },
    devices: {
      description: 'the devices paired with this computer',
      list: 'list the paired devices (ID, name, platform, paired, last seen, app version)',
      revoke: 'unpair a device: it is disconnected and must pair again',
      empty: 'No paired devices. Run `remote-harness pair` to pair one.',
      columns: {
        id: 'ID',
        name: 'Name',
        platform: 'Platform',
        paired: 'Paired',
        seen: 'Last seen',
        app: 'App',
      },
      never: 'never',
      revoked: (id: string) => `Device ${id} revoked.`,
      notFound: (id: string) => `No paired device ${id}.`,
    },
    rules: {
      description: '"always allow" rules created by the app',
      list: 'list the rules created by the app',
      empty: 'No rules created by the app.',
      undo: 'remove the rule from the file it was written to',
      notFound: (id: string) => `Rule ${id} not found.`,
      removed: (rule: string, file: string) => `Rule ${rule} removed from ${file}.`,
      alreadyGone: 'The rule was no longer in the file.',
    },
    approvals: {
      description: 'what devices allowed, denied, undid and deleted (last 30 days)',
      list: 'list the approval log, most recent first',
      empty: 'Nothing in the approval log for the last 30 days.',
      actions: {
        allow: 'allowed',
        allowAlways: 'allowed always',
        deny: 'denied',
        undo: 'undid rule',
        delete: 'deleted rule',
      },
      thisComputer: 'this computer',
    },
  },
  install: {
    missingProviderKey: (id: string, provider: string) =>
      `No ${provider} key stored for profile ${id}: run \`remote-harness provider key ${id}\`.`,
    shortcut: (path: string) => `shortcut ${path}`,
    shellPath: (files: string) => `PATH in ${files}`,
    hooksIn: (path: string) => `hooks in ${path}`,
    codexTrust:
      'Codex asks once to trust new hooks: open `codex` and choose "Trust all and continue" (or review them in /hooks). Until then its sessions stay read-only.',
    geminiTrust:
      'Gemini CLI runs no hooks in a folder it does not trust: when `gemini` asks, trust the folder (or use /permissions). Until then its sessions there stay read-only and approvals stay in the terminal.',
    launcherRemoved: (id: string) => `launcher ${id} removed`,
    hooksRemovedFrom: (path: string) => `hooks removed from ${path}`,
    statusLineIn: (path: string) => `status line in ${path}`,
    statusLineRestored: (path: string) => `status line restored in ${path}`,
    hookSecretRotated: (path: string) =>
      `hooks secret replaced (older versions put it on curl's command line); curl now reads it from ${path} — a running daemon and the open sessions use it once restarted`,
    tmuxConf: (path: string) => `tmux server config ${path}`,
    profilePickerIn: (path: string) => `profile picker ${path}`,
    profilePickerRemoved: (path: string) => `profile picker ${path} removed`,
    /** Texts of the generated `rhnss` script, in the language it is written in. */
    profilePicker: {
      question: 'Which profile do you want to start?',
      answer: (count: number) => `Number (1-${count}): `,
      invalid: (count: number) => `Type a number from 1 to ${count}, or press Enter to cancel.`,
    },
    tmuxSessionRenamed: (from: string, to: string) =>
      `tmux session ${from} renamed to ${to} (its windows are untouched)`,
    secretsMigrated: (count: number) =>
      `${count} ${count === 1 ? 'secret' : 'secrets'} copied to the "remote-harness" entries of the Keychain / Secret Service (the "claude-remote" entries stay)`,
    serviceRelabelled: (label: string) =>
      `the background service now runs as ${label}: macOS may ask again for folder access and notifications`,
    legacyTmuxSessions: (session: string) =>
      `sessions started before this version are still on your default tmux server and are no longer managed: finish them with \`tmux attach -t ${session}\`; new sessions open on the Remote Harness server (\`remote-harness tmux\`)`,
  },
  setup: {
    languageQuestion: 'Language',
    keys: {
      navigate: 'navigate',
      select: 'select',
      submit: 'confirm',
      all: 'all',
      invert: 'invert',
    },
    yes: 'yes',
    no: 'no',
    welcome: {
      title: 'Welcome to Remote Harness!',
      intro1: (machine: string) => `Let's get this ${machine} ready so you can follow and control`,
      intro2: 'your coding agents from your phone. It takes about 2 minutes.',
      footer: (version: string) => `v${version} · ↑/↓ to choose · Enter to confirm · Ctrl+C to quit`,
    },
    steps: {
      accounts: 'Claude Code accounts',
      installing: 'Installing launchers, PATH and hooks',
      service: 'Background service',
      pair: 'Pairing the phone',
    },
    noAccounts: 'No Claude Code account found. Run `claude` once to log in, then `remote-harness setup`.',
    confirmSave: 'Save and install?',
    nothingChanged: 'Nothing was changed.',
    serviceQuestion: (machine: string) =>
      `Start Remote Harness with the ${machine} (and restart it if it crashes)?`,
    noService: 'No service: run `remote-harness start` whenever you want to use it.',
    serviceUnavailable:
      '  systemd user services are not available here (`systemctl --user`).\n' +
      '  Run `remote-harness start` whenever you want to use it (e.g. in a tmux window or from your init system).',
    lingerQuestion:
      'Keep Remote Harness running after you log out and start it at boot? (loginctl enable-linger)',
    lingerEnabled: 'lingering enabled (loginctl enable-linger)',
    lingerFailed:
      "  Couldn't enable lingering. Run `sudo loginctl enable-linger $USER` to keep the daemon running after logout.",
    lingerSkipped:
      '  Without lingering the daemon stops when you log out. Enable it later with `loginctl enable-linger $USER`.',
    phoneHint:
      '  On the phone: install the Remote Harness app and tap "QR code". It reaches this computer from anywhere.',
    showQr: 'Show the pairing QR code now?',
    profilePicker: 'Add the rhnss command, which asks which profile to start?',
    done: {
      installed: 'Remote Harness installed.',
      openTerminal: (command: string) => `1. Open a new terminal (or ${command})`,
      useAliases: (aliases: string, claude: string) =>
        `2. Use ${aliases} instead of ${claude}, with the same arguments`,
      usePicker: (command: string) => `   or ${command}, which asks which profile to start`,
      pairIfNeeded: (command: string) => `3. Pair with ${command} if you haven't yet`,
      footer: 'remote-harness doctor checks it all · remote-harness setup edits accounts',
    },
    accounts: {
      explain:
        '  Each Claude Code account lives in a configuration folder (CLAUDE_CONFIG_DIR).\n' +
        '  For each one you choose a command (alias) that opens it in tmux, ready for the phone.',
      which: 'Which accounts do you want to control from the phone?',
      noneFound: (machine: string) => `  No Claude Code account found on this ${machine}; let's create one.`,
      more: 'Any other account?',
      howToAdd: 'How do you want to add the account?',
      noContinue: 'No, continue',
      create: 'Create a new account',
      createDescription:
        'Creates the folder and opens Claude Code in it so you can log in (e.g. a work account)',
      existing: 'Add a folder that already exists',
      existingDescription: 'A folder used before with CLAUDE_CONFIG_DIR=<folder> claude',
      folderPath: 'Folder path (e.g. ~/.claude-work):',
      folderNotFound:
        'Folder not found. For an account that does not exist yet, choose "Create a new account".',
      alias: 'Command (alias) to open this account:',
      aliasClash: (alias: string, path: string) =>
        `\`${alias}\` already exists at ${path}. The launcher will take precedence in PATH. Use it anyway?`,
      name: 'Name shown in the app:',
      nameRequired: 'Give it a name to recognize the account in the app.',
    },
    copyMain: {
      question: (main: string, dir: string) => `Bring the configuration of ${main} into ${dir}?`,
      note: (main: string) =>
        `  Space toggles, Enter confirms. Copied once from ${main}, without the login, credentials or history; nothing the folder already has is replaced.`,
      items: {
        settings: 'Settings (settings.json)',
        memory: 'Memory (CLAUDE.md)',
        skills: 'Skills',
        commands: 'Commands',
        agents: 'Agents',
        plugins: 'Plugins (the installed list)',
        mcp: 'MCP servers',
      },
      link: (main: string) =>
        `Link skills, commands and agents to ${main} instead of copying them (they stay in sync)`,
      declined: 'Nothing copied: the folder starts empty.',
      status: {
        copied: (item: string) => `${item}: copied`,
        linked: (item: string) => `${item}: linked`,
        merged: (item: string) => `${item}: added to what the folder had`,
        kept: (item: string) => `${item}: already there, kept`,
        missing: (item: string) => `${item}: not in the main profile`,
      },
    },
    newAccount: {
      folder: 'Folder for the new account:',
      alreadyLoggedIn: (dir: string, login: string) => `${dir} is already logged in (${login})`,
      instructions: (dir: string) =>
        `\n  I'll open Claude Code using ${dir}. Once inside:\n` +
        '  1. Follow the initial setup and sign in with the account this folder will use (if it does not ask, type /login)\n' +
        '  2. After logging in, type /exit to come back here\n',
      pressEnter: 'Press Enter to open Claude Code',
      loggedIn: (dir: string, login: string) => `Logged in at ${dir} (${login})`,
      claudeMissing: "\n  Couldn't open `claude`. Install Claude Code: https://claude.com/claude-code",
      noLogin: '\n  No login found in that folder.',
      whatNow: 'What now?',
      retry: 'Open Claude Code again',
      addAnyway: "Add it anyway (I'll log in later through the alias)",
      giveUp: 'Give up on this account',
    },
    provider: {
      add: (provider: string) => `Add an ${provider} profile`,
      addDescription: (provider: string) =>
        `Claude Code routed through ${provider}, paid with your ${provider} key (no Anthropic login)`,
      title: (provider: string) => `\n  Profiles routed through ${provider}:`,
      manage: (id: string, provider: string, key: string) => `${id} · via ${provider} · ${key}`,
      keyStored: 'key stored',
      keyMissing: 'no key stored',
      keep: 'Keep it',
      replaceKey: 'Replace the key',
      remove: 'Remove the profile',
      removeDescription: 'Removes its launcher, hooks and stored key; the folder stays',
      folder: 'Folder of the profile (its own CLAUDE_CONFIG_DIR):',
      model: "Default model (optional, e.g. anthropic/claude-sonnet-5.5; empty = the gateway's default):",
      key: (provider: string) => `${provider} API key (hidden; empty = store it later):`,
      checking: (provider: string) => `Checking the key with ${provider}…`,
      accepted: 'Key accepted',
      acceptedCredits: (left: string) => `Key accepted · ${left} in credits left`,
      rejected: (provider: string) => `${provider} rejected this key.`,
      unchecked: (provider: string, reason: string) =>
        `Could not check the key with ${provider} (${reason}); it will be stored anyway.`,
      whatNow: 'What now?',
      retry: 'Type it again',
      keepAnyway: 'Store it anyway',
      skip: 'Skip it (store it later)',
      later: (id: string) => `No key for now. Later: remote-harness provider key ${id}`,
      keySaved: (id: string, store: string) => `key of ${id} stored ${store}`,
      keyRemoved: (id: string) => `key of ${id} removed from the secret store`,
      keyFailed: (id: string, error: string) => `could not store the key of ${id}: ${error}`,
      via: (provider: string) => `via ${provider}`,
    },
  },
  /** Windows (WSL2) texts: CLI, doctor and setup. */
  wsl: {
    windowsHint:
      'On Windows, Remote Harness runs inside WSL2. In PowerShell: `irm https://remoteharness.app/install | iex`',
    detected: (distro: string) => `WSL2 (distribution ${distro})`,
    unknownDistro: 'unknown',
    systemd: 'systemd running in WSL',
    systemdHint: 'run `remote-harness setup` to enable it ([boot] systemd=true in /etc/wsl.conf)',
    systemdPendingHint:
      'already enabled in /etc/wsl.conf: run `wsl --shutdown` in Windows PowerShell and open the distribution again',
    networking: (mode: string) => `WSL networking: ${mode}`,
    networkingUnknown: 'unknown (%UserProfile%\\.wslconfig not found)',
    logonTask: 'Windows logon task "Remote Harness" (starts WSL at logon)',
    logonTaskHint: 'optional: `remote-harness setup` creates it',
    logonTaskMissing: 'no Windows logon task: WSL (and the daemon) only start when you open the distribution',
    logonTaskRemoved: 'Windows logon task "Remote Harness" removed',
    serviceNoSystemd:
      'systemd is not running in this WSL distribution, so there is no background service. Run `remote-harness setup` to enable it ([boot] systemd=true in /etc/wsl.conf), then `wsl --shutdown` in Windows PowerShell.',
    restart:
      '  For it to take effect, in Windows PowerShell run `wsl --shutdown`, open the distribution again and run `remote-harness setup`.',
    systemdIntro:
      '  Inside WSL the background service needs systemd, which is off in this distribution.\n' +
      '  It is turned on by [boot] systemd=true in /etc/wsl.conf (a root file, backed up first) with:',
    systemdCommand: (command: string) => `    ${command}`,
    systemdQuestion: 'Enable systemd in WSL now? (sudo may ask for your Linux password)',
    systemdEnabled: 'systemd enabled in /etc/wsl.conf',
    systemdFailed: (error: string) =>
      `  Couldn't change /etc/wsl.conf (${error}). Add these lines to it with \`sudo nano /etc/wsl.conf\`:\n    [boot]\n    systemd=true`,
    systemdSkipped:
      '  Without systemd there is no background service: run `remote-harness start` whenever you want to use it.',
    systemdPending: '  systemd is already enabled in /etc/wsl.conf, but WSL has not restarted since.',
    logonTaskQuestion:
      'Start WSL when you log in to Windows, so the daemon runs without opening a terminal? (Scheduled Task "Remote Harness")',
    logonTaskCreated: 'Windows logon task "Remote Harness"',
    logonTaskFailed: (error: string, command: string) =>
      `  Couldn't create the task (${error}). In PowerShell (as administrator if access is denied):\n    ${command}`,
    logonTaskSkipped:
      '  Without the logon task, WSL and the daemon start when you open the distribution. Create it later with `remote-harness setup`.',
    mirroredQuestion:
      'Let phones on your network reach this computer directly? (mirrored networking in .wslconfig; without it they connect through the relay)',
    mirroredEnabled: (path: string) => `networkingMode=mirrored in ${path}`,
    mirroredAlready: (path: string) => `networkingMode=mirrored was already in ${path}`,
    mirroredNoConfig:
      "  Couldn't find %UserProfile%\\.wslconfig (is Windows interop off?). Add [wsl2] networkingMode=mirrored to it by hand.",
  },
  /** How texts name this machine (with the article in each text). */
  power: {
    why: 'Remote Harness sessions are running',
  },
  bundle: {
    folderAccess:
      'Remote Harness runs your coding agent sessions in this folder and needs to read and write its files.',
  },
  machine: { darwin: 'Mac', linux: 'computer' },
  /** Where the tray opens a session (`terminal` in config.json, #615). */
  terminals: {
    choices: {
      window: 'Remote Harness terminal window',
      auto: 'Automatic (the terminal app that is open)',
      ghostty: 'Ghostty',
      iterm2: 'iTerm2',
      wezterm: 'WezTerm',
      kitty: 'kitty',
      alacritty: 'Alacritty',
      terminal: 'Terminal',
    },
    thisTerminal: (label: string) => `${label} (this terminal)`,
    question: 'Where should a session open when you click it in the Remote Harness icon?',
    openIn: 'Open sessions in',
    missingTitle: (app: string) => `${app} was not found`,
    missingBody: (used: string) =>
      `The session opened in ${used} instead. Choose another terminal in Preferences or with remote-harness terminal.`,
  },
  profiles: {
    defaultName: 'Personal',
    /** Suffix of a suggested `~/.claude-<name>` folder: 0 and 1 are words, the rest numbered. */
    newDirName: (index: number) => (index === 0 ? 'work' : index === 1 ? 'personal' : `account-${index}`),
    newDirFallback: 'new',
    claudeAccount: 'Claude account',
    apiKey: 'API key',
    aliasFormat: 'Use lowercase letters, numbers, - or _, starting with a letter (up to 32).',
    aliasReserved: (alias: string) => `"${alias}" is reserved: the launcher calls \`${alias}\` itself.`,
    aliasTaken: (alias: string) => `"${alias}" is already used by another profile.`,
    dirAbsolute: 'Use an absolute path or one starting with ~/.',
    dirOtherTool: (dir: string) => `${dir} belongs to another tool; choose another name.`,
    dirInList: 'That folder is already in the account list.',
    dirIsFile: 'A file with that name already exists.',
  },
  /** Sent back to Claude Code (shown in its TUI). */
  claudeCode: {
    denied: 'Denied by Remote Harness',
    keepPlanning: 'The user wants to keep planning. Revise the plan before calling ExitPlanMode again.',
  },
  live: {
    states: { working: 'Working', waiting: 'Waiting for you', done: 'Done', closed: 'Session closed' },
    steps: {
      thinking: 'thinking',
      writing: 'writing the answer',
      command: 'running a command',
      editing: 'editing files',
      reading: 'reading files',
      searching: 'searching the code',
      web: 'browsing the web',
      agent: 'running a subagent',
      planning: 'updating the plan',
      tool: 'using a tool',
      permission: 'permission pending',
    },
    tools: (count: number) => (count === 1 ? '1 tool' : `${count} tools`),
    /** The other sessions sharing one Live Activity, by state (#663): "2 working · 1 waiting". */
    summary: {
      working: (count: number) => `${count} working`,
      waiting: (count: number) => `${count} waiting`,
      done: (count: number) => `${count} done`,
    },
    /** Running subagents and background tasks of the session, each shown when there is at least one. */
    subagents: (count: number) => (count === 1 ? '1 subagent' : `${count} subagents`),
    background: (count: number) => (count === 1 ? '1 background task' : `${count} background tasks`),
    /** Time since the state changed; the widget puts a live counter in `{time}`. */
    ago: '{time} ago',
    /** Lock screen buttons while a tool permission waits. */
    allow: 'Allow',
    deny: 'Deny',
    /** Beside the frozen timer once the turn is done. */
    total: 'total',
    /** Under the state once the session closed. */
    closedHint: 'transcript kept · resume from the app',
    /** What the session is doing: a fixed phrase per kind of step (never the step's input). */
    activities: {
      readingDocs: 'Reading docs…',
      exploring: 'Exploring the code…',
      updatingScripts: 'Updating scripts…',
      editingCode: 'Editing code…',
      creatingPdf: 'Creating a PDF…',
      committing: 'Committing and pushing…',
      testing: 'Running tests…',
      building: 'Building…',
      installing: 'Installing dependencies…',
      command: 'Running commands…',
      researching: 'Researching on the web…',
      delegating: (count: number) =>
        count === 1 ? 'Delegating to 1 agent…' : `Delegating to ${count} agents…`,
      planning: 'Planning…',
      thinking: 'Thinking…',
      writing: 'Writing the answer…',
      tool: 'Using tools…',
      /** Done state; `duration` is the turn's length in words from `liveTurnDuration` ("12 min"). */
      finishedAfter: (duration: string) => `Finished after ${duration}`,
    },
    /** Small words around the card's timers, and its Open button. */
    labels: {
      working: 'working',
      waiting: 'waiting',
      notified: 'notified',
      finished: 'finished',
      open: 'Open',
    },
  },
  updates: {
    available: (version: string) => `Remote Harness ${version} available`,
    availableBody: 'Update from the menu bar icon or run `remote-harness update`.',
    older: (version: string) => `Remote Harness ${version} on this channel is older`,
    olderBody: 'Choose "Install" in the menu bar icon or run `remote-harness update` to switch to it.',
    updating: (version: string) => `Updating Remote Harness to ${version}…`,
    tray: {
      tooltip: (version: string) => `Remote Harness ${version}`,
      running: (version: string) => `Running · ${version}`,
      updateAvailable: (version: string) => `Update available: ${version}`,
      updating: 'Updating…',
      check: 'Check for updates',
      checking: 'Checking…',
      updateNow: (version: string) => `Update now (${version})`,
      installOlder: (version: string) => `Install ${version} (older)`,
      auto: 'Automatic updates',
      channel: 'Channel',
      channels: { main: 'main (stable)', development: 'development' },
      logs: 'Open logs',
      restart: 'Restart daemon',
      doctor: 'Run doctor',
      quit: 'Quit tray',
      /** Shell sections of the menu (change 65). */
      status: (machine: string, version: string, since: string, paths?: string) =>
        [machine, paths, version, `since ${since}`].filter(Boolean).join(' · '),
      waiting: 'Waiting for you',
      allow: 'Allow',
      always: 'Always allow',
      deny: 'Deny',
      focus: 'Open in terminal (tmux)',
      rename: 'Rename…',
      close: 'Close session',
      seeAllSessions: 'See all sessions…',
      seeAllDevices: (count: number) => `See all devices (${count})…`,
      allDevices: (count: number) => `See all devices (${count})`,
      sessionsWindowTitle: 'Sessions',
      searchSessions: 'Search sessions',
      copyPath: 'Copy path',
      /** A live session with no pane on the Remote Harness tmux server (#613). */
      outsideTmux: 'outside tmux',
      outsideTmuxHint:
        "Started outside Remote Harness's tmux, so there is no terminal to open from here. Sessions started with a profile's command can be opened here.",
      renamePromptTitle: 'Rename session',
      renameConfirm: 'Rename',
      cancel: 'Cancel',
      prefsWindowTitle: 'Remote Harness Preferences',
      tabGeneral: 'General',
      tabUpdates: 'Updates',
      tabNotifications: 'Notifications',
      tabProfiles: 'Profiles',
      tabPairing: 'Pairing',
      tabAdvanced: 'Advanced',
      prefMachineName: 'Machine name',
      prefShowInMenuBar: 'Show in menu bar',
      prefStartAtLogin: 'Start at login',
      prefPushHint: 'Covers notifications and the live status on your phone',
      muteRulesHint: 'Muted sessions are managed from the app',
      updatesUnavailable: 'Updates are off in this build',
      sessions: (total: number, running: number) =>
        running > 0 ? `Sessions · ${total} · ${running} running` : `Sessions · ${total}`,
      noSessions: 'No sessions',
      ended: (count: number) => (count === 1 ? '1 ended session' : `${count} ended sessions`),
      states: { running: 'running', waiting: 'waiting', idle: 'idle', ended: 'ended' },
      worktree: 'worktree',
      phones: (count: number, push: boolean) => `Phones · ${count}${push ? ' · push ✓' : ''}`,
      newSession: 'New session…',
      pair: 'Pair a phone…',
      docs: 'Open the docs',
      prefs: 'Preferences…',
      pairMenu: 'Pair a phone',
      pairInTerminal: 'Show the pairing in the terminal',
      pairNote: 'Single use · expires in 5 minutes',
      pairConfirm: (code: string) => `On the phone, enter ${code}`,
      prefsMenu: 'Preferences',
      prefPermissions: 'Show permission requests here',
      keepAwake: 'Keep the computer awake',
      keepAwakeModes: { off: 'Never', sessions: 'While sessions are active', always: 'Always' },
      prefPush: 'Push notifications',
      openConfig: 'Open the config file…',
      quitMenu: 'Quit',
      hideIcon: 'Hide the icon (the service keeps running)',
      stopService: 'Stop the service until the next login',
      /** Paths, devices, the popover and the new Preferences tabs (change 170). */
      paths: {
        both: 'direct + relay paths',
        direct: 'direct path',
        relay: 'relay path',
        none: 'not reachable yet',
      },
      devicePath: { both: 'direct + relay', direct: 'direct', relay: 'relay' },
      devices: (count: number, push: boolean) => `Devices · ${count}${push ? ' · push ✓' : ''}`,
      devicesTitle: 'Devices',
      pushOn: 'push ✓',
      pushOff: 'push off',
      noDevices: 'No paired devices',
      noDevicesHint: 'Pair a phone to follow your sessions from it',
      online: (path: string) => `online · ${path}`,
      offline: 'offline',
      pairedAgo: (ago: string) => `paired ${ago}`,
      lastSeen: (ago: string) => `last seen ${ago}`,
      neverSeen: 'not seen yet',
      justNow: 'just now',
      revoke: 'Revoke…',
      revokeConfirm: 'Revoke and sign it out',
      revokeConfirmText: (name: string) => `Revoke ${name}? It has to pair again to reach this computer.`,
      sessionsTitle: 'Sessions',
      sessionsDetail: (total: number, running: number) =>
        running > 0 ? `${total} · ${running} running` : `${total}`,
      runningPill: 'running',
      updateAvailableShort: 'update',
      appName: 'Remote Harness',
      tabNetwork: 'Network',
      tabDevices: 'Devices',
      profileName: 'Name',
      profileAgent: 'Agent',
      profileFolder: 'Config folder',
      directPath: 'Direct path',
      pathState: 'Status',
      directAddresses: 'Addresses',
      directHint: 'Devices on the same network or VPN connect straight to this computer',
      connectionRelay: 'Connection relay',
      homeRelay: 'Home relay',
      noHomeRelay: 'No connection relay answers yet',
      relayHint: 'The connection relay forwards end-to-end encrypted traffic and cannot read it',
      connectedNow: 'Connected now',
      connectedCounts: (direct: number, relay: number) =>
        direct + relay === 0 ? 'no devices' : `${direct} direct · ${relay} relay`,
      networkHint: 'These settings live in the config file and apply after a restart',
      on: 'On',
      off: 'Off',
    },
  },
  push: {
    sessionDone: 'Session finished',
    sessionWorking: 'Session working',
    sessionWaiting: 'Session waiting for you',
    permissionPending: 'Permission pending',
    questionPending: 'The agent is waiting for your answer',
    planPending: 'Plan ready for review',
    questionReminder: 'Still waiting for your answer',
    planReminder: 'Plan still waiting for review',
    /** Scheduled prompts (#432); the body is the schedule's title. */
    scheduleRan: 'Scheduled prompt sent',
    scheduleFailed: 'Scheduled prompt failed',
    scheduleMissed: 'Scheduled prompt missed',
    testTitle: 'Test notification',
    testBody: (host: string) => `Notifications from ${host} are working`,
  },
}

/** Shape every catalog must have (string literals widened to `string`). */
export type Messages = typeof enUS
