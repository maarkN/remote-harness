import { describe, expect, test } from 'vitest'
import {
  type ClientMessage,
  CodexPresetSchema,
  checkoutPeers,
  LiveDataMessageSchema,
  LiveStatusPropsSchema,
  liveNotificationText,
  liveTurnDuration,
  liveWaves,
  ProfileSchema,
  parseClientMessage,
  parseServerMessage,
  type ServerMessage,
  type Session,
} from '../src/index.ts'

const clientSamples: ClientMessage[] = [
  { type: 'auth', id: '1', protocolVersion: 2 },
  { type: 'ping', id: '1' },
  { type: 'devices.list', id: '1' },
  { type: 'devices.revoke', id: '1', deviceId: 'abcd' },
  { type: 'pairing.create', id: '1' },
  { type: 'permissions.list', id: '1' },
  { type: 'changes.list', id: '1', sessionId: 's' },
  { type: 'transcript.search', id: '1', query: 'connection pool', limit: 20 },
  { type: 'transcript.search', id: '1', query: 'pool', sessionId: 's', limit: 1, cursor: 's:3.0' },
  { type: 'changes.diff', id: '1', sessionId: 's', path: 'src/a.ts' },
  { type: 'changes.commit', id: '1', sessionId: 's', paths: ['src/a.ts'], message: 'fix: a' },
  {
    type: 'changes.commit',
    id: '1',
    sessionId: 's',
    paths: ['src/a.ts'],
    message: 'fix: a',
    newBranch: 'fix-a',
    force: true,
  },
  { type: 'changes.push', id: '1', sessionId: 's' },
  { type: 'changes.pr', id: '1', sessionId: 's', title: 'Fix a', body: '' },
  { type: 'changes.generate', id: '1', sessionId: 's', kind: 'commit', paths: ['src/a.ts'] },
  { type: 'changes.generate', id: '1', sessionId: 's', kind: 'pr' },
  { type: 'changes.diff', id: '1', sessionId: 's', path: 'src/a.ts', offset: 2000 },
  { type: 'rules.list', id: '1' },
  { type: 'rules.undo', id: '1', ruleId: 'a1b2c3d4' },
  { type: 'rules.delete', id: '1', file: '/p/.claude/settings.local.json', rule: 'Bash(ls:*)' },
  { type: 'approvals.list', id: '1' },
  { type: 'sessions.list', id: '1' },
  { type: 'session.subscribe', id: '1', sessionId: 's', sinceCursor: 3 },
  { type: 'session.unsubscribe', id: '1', sessionId: 's' },
  { type: 'session.history', id: '1', sessionId: 's', before: 50, limit: 50 },
  { type: 'session.input', id: '1', sessionId: 's', text: 'oi\nlinha 2 @src/a.ts', mode: 'now' },
  { type: 'session.input', id: '1', sessionId: 's', text: '', attachmentIds: ['a1', 'a2'], mode: 'now' },
  { type: 'attachment.upload', id: '1', sessionId: 's', mimeType: 'image/png', data: 'iVBORw0KGgo=' },
  { type: 'transcript.image', id: '1', sessionId: 's', agentId: 'a', imageId: '12.0' },
  { type: 'session.key', id: '1', sessionId: 's', key: 'Escape' },
  { type: 'session.setMode', id: '1', sessionId: 's', mode: 'plan' },
  { type: 'command.run', id: '1', sessionId: 's', command: 'git status' },
  { type: 'command.cancel', id: '1', runId: 'r1' },
  {
    type: 'permission.respond',
    id: '1',
    requestId: 'r',
    decision: 'allow',
    always: { rule: 'Bash(pnpm test:*)', scope: 'project' },
  },
  {
    type: 'permission.answer',
    id: '1',
    requestId: 'r',
    answer: { kind: 'question', answers: { 'Which database?': 'Postgres, SQLite' } },
  },
  {
    type: 'permission.answer',
    id: '1',
    requestId: 'r',
    answer: { kind: 'plan', decision: 'keepPlanning', feedback: 'split step 2' },
  },
  { type: 'device.register', id: '1', fcmToken: 'tok' },
  { type: 'device.register', id: '1', fcmToken: 'tok', platform: 'android' },
  { type: 'device.register', id: '1', fcmToken: 'tok', platform: 'android', turnActions: true },
  { type: 'device.unregister', id: '1', fcmToken: 'tok' },
  { type: 'app.visibility', id: '1', foreground: true },
  { type: 'push.test', id: '1', fcmToken: 'tok' },
  { type: 'live.register', id: '1', sessionId: 's', platform: 'ios', fcmToken: 'tok', activityToken: 'ab12' },
  { type: 'live.register', id: '1', sessionId: 's', platform: 'android', fcmToken: 'tok' },
  {
    type: 'live.register',
    id: '1',
    sessionId: 's',
    platform: 'android',
    fcmToken: 'tok',
    androidDataMessages: true,
  },
  { type: 'live.unregister', id: '1', sessionId: 's' },
  { type: 'live.follow', id: '1', sessionId: 's', device: { platform: 'android', fcmToken: 'tok' } },
  {
    type: 'live.follow',
    id: '1',
    sessionId: 's',
    device: {
      platform: 'ios',
      fcmToken: 'tok',
      relay: { url: 'https://relay.example/r', grant: 'g' },
      startToken: 'ab12',
      startRelay: { url: 'https://relay.example/r', grant: 'g2' },
    },
  },
  { type: 'live.unfollow', id: '1', sessionId: 's', fcmToken: 'tok' },
  {
    type: 'live.autoFollow',
    id: '1',
    profileId: 'work',
    enabled: true,
    device: { platform: 'ios', fcmToken: 'tok' },
  },
  { type: 'live.follows', id: '1', device: { platform: 'ios', fcmToken: 'tok' } },
  { type: 'session.close', id: '1', sessionId: 's' },
  { type: 'session.close', id: '1', sessionId: 's', worktree: 'push-delete' },
  { type: 'worktree.inspect', id: '1', sessionId: 's' },
  { type: 'worktree.cleanup', id: '1', sessionId: 's', action: 'delete' },
  { type: 'session.input', id: '1', sessionId: 's', text: 'later', mode: 'auto' },
  { type: 'queue.update', id: '1', sessionId: 's', itemId: 'q1', text: 'edited' },
  { type: 'queue.remove', id: '1', sessionId: 's', itemId: 'q1' },
  { type: 'queue.sendNow', id: '1', sessionId: 's', itemId: 'q1' },
  {
    type: 'queue.restore',
    id: '1',
    sessionId: 's',
    item: {
      id: 'q1',
      sessionId: 's',
      text: 'later',
      attachmentIds: [],
      createdAt: '2026-12-06T10:00:00Z',
      error: null,
    },
    index: 1,
  },
  { type: 'queue.flush', id: '1', sessionId: 's' },
  { type: 'queue.sendNext', id: '1', sessionId: 's' },
  { type: 'pane.focus', id: '1', sessionId: 's' },
  { type: 'daemon.update.check', id: '1' },
  { type: 'daemon.update.check', id: '1', channel: 'development', force: true },
  { type: 'daemon.update.start', id: '1', channel: 'main' },
  {
    type: 'device.register',
    id: '1',
    fcmToken: 'tok',
    platform: 'ios',
    relay: { url: 'https://relay.example/r', grant: 'g' },
  },
  {
    type: 'live.register',
    id: '1',
    sessionId: 's',
    platform: 'ios',
    fcmToken: 'tok',
    relay: { url: 'https://relay.example/r', grant: 'g' },
  },
  {
    type: 'live.register',
    id: '1',
    sessionId: 's',
    platform: 'android',
    fcmToken: 'tok',
    palette: {
      background: '#0D0D0D',
      text: '#E8E6E3',
      textMuted: '#8A8784',
      accent: '#E8A33D',
      success: '#7FB069',
      warning: '#F3DC7A',
    },
  },
  { type: 'files.search', id: '1', sessionId: 's', query: 'src', limit: 20 },
  { type: 'commands.list', id: '1', sessionId: 's' },
  { type: 'projects.list', id: '1', profileId: 'claudin' },
  { type: 'models.list', id: '1', profileId: 'work' },
  { type: 'provider.status', id: '1', profileId: 'work' },
  { type: 'directories.list', id: '1', path: '~', limit: 200 },
  { type: 'directories.list', id: '1', path: '~/work', prefix: 'ap', hidden: true, limit: 20 },
  { type: 'diagnostics.errors', id: '1' },
  { type: 'diagnostics.logs', id: '1' },
  { type: 'machine.permissions', id: '1' },
  { type: 'machine.openSettingsPane', id: '1', pane: 'fullDiskAccess' },
  { type: 'machine.openSettingsPane', id: '1', pane: 'accessibility' },
  { type: 'session.start', id: '1', profileId: 'claudin', cwd: '/tmp' },
  { type: 'session.start', id: '1', profileId: 'claudin', cwd: '/tmp', worktree: true },
  { type: 'session.start', id: '1', profileId: 'work', cwd: '/tmp', model: 'anthropic/claude-opus-5.5' },
  { type: 'session.start', id: '1', profileId: 'claudin', cwd: '/tmp', name: 'Rate limit on login' },
  { type: 'session.start', id: '1', profileId: 'claudin', cwd: '/tmp', prompt: 'Review the open PR' },
  { type: 'checkout.inspect', id: '1', profileId: 'claudin', cwd: '/tmp' },
  { type: 'session.resume', id: '1', profileId: 'claudin', sessionId: 's' },
  { type: 'pane.subscribe', id: '1', sessionId: 's' },
  { type: 'pane.unsubscribe', id: '1', sessionId: 's' },
  { type: 'settings.mute', id: '1', target: 'profile', targetId: 'claudin', muted: true },
  { type: 'schedules.list', id: '1' },
  {
    type: 'schedule.create',
    id: '1',
    schedule: {
      title: 'Daily summary',
      prompt: 'Summarize yesterday',
      target: { kind: 'session', sessionId: 's' },
      when: { kind: 'repeat', time: '09:00', days: [1, 2, 3, 4, 5] },
      enabled: true,
    },
  },
  {
    type: 'schedule.update',
    id: '1',
    scheduleId: 'sch1',
    schedule: {
      title: 'Once',
      prompt: 'Run the tests',
      target: { kind: 'new', profileId: 'claudin', cwd: '/w', worktree: true, name: 'Nightly' },
      when: { kind: 'once', at: '2026-11-02T08:00:00.000Z' },
      enabled: true,
    },
  },
  { type: 'schedule.remove', id: '1', scheduleId: 'sch1' },
  { type: 'schedule.run', id: '1', scheduleId: 'sch1' },
]

const session: Session = {
  id: 's',
  profileId: 'claudin',
  cwd: '/tmp',
  title: 'x',
  state: 'idle',
  permissionMode: 'default',
  approvalPolicy: null,
  permissionProfile: null,
  controllable: true,
  paneId: '%1',
  updatedAt: '2026-10-14T00:00:00Z',
  subagents: [],
  backgroundTasks: 0,
  lastActivity: null,
  checkout: { root: '/tmp', branch: 'main' },
  status: { model: 'Opus 5.5', effort: 'high', context: { usedTokens: 124_000, size: 200_000, percent: 62 } },
}

const serverSamples: ServerMessage[] = [
  { type: 'command.started', replyTo: '1', runId: 'r1', cwd: '/w' },
  { type: 'command.output', runId: 'r1', stream: 'stderr', text: 'warn\n' },
  {
    type: 'command.exit',
    runId: 'r1',
    exitCode: null,
    signal: 'SIGTERM',
    reason: 'timeout',
    durationMs: 300_000,
    truncated: false,
  },
  {
    type: 'auth.ok',
    protocolVersion: 1,
    daemonVersion: '0.1.0',
    host: 'mac',
    profiles: [],
    defaultRuleScope: 'project',
    muted: { profiles: [], sessions: [] },
    push: { mode: 'relay' },
  },
  { type: 'push.testResult', replyTo: '1', result: 'unregistered' },
  { type: 'live.followed', replyTo: '1', sessionIds: ['s'], autoFollowProfiles: ['work'] },
  { type: 'pong', replyTo: '1' },
  { type: 'ack', replyTo: '1' },
  { type: 'error', replyTo: '1', code: 'not_found', message: 'x' },
  { type: 'sessions.snapshot', replyTo: 'abc', sessions: [session] },
  { type: 'session.updated', session },
  { type: 'session.removed', sessionId: 's' },
  { type: 'session.started', replyTo: '1', paneId: '%1', sessionId: 's' },
  { type: 'session.started', replyTo: '1', paneId: '%1', sessionId: null },
  { type: 'session.state', sessionId: 's', state: 'running', permissionMode: 'plan' },
  {
    type: 'transcript.entries',
    sessionId: 's',
    entries: [
      {
        key: 'u:0',
        cursor: 2,
        index: 0,
        uuid: 'u',
        timestamp: null,
        isSidechain: false,
        kind: 'user',
        text: 'oi',
        images: [],
      },
    ],
  },
  { type: 'transcript.page', replyTo: '1', sessionId: 's', entries: [], hasMore: false, lineCount: 0 },
  {
    type: 'transcript.searchResult',
    replyTo: '1',
    hits: [
      {
        sessionId: 's',
        key: 'u1:0',
        cursor: 3,
        index: 0,
        kind: 'user',
        timestamp: null,
        snippet: 'check the connection pool',
        cutStart: true,
        cutEnd: false,
        ranges: [
          { start: 10, end: 20 },
          { start: 21, end: 25 },
        ],
      },
    ],
    nextCursor: 's:3.0',
    scanned: 1,
  },
  { type: 'pane.frame', sessionId: 's', text: '>', cols: 80, rows: 24 },
  { type: 'pane.diff', sessionId: 's', cols: 80, rows: 24, lineCount: 2, lines: [[1, '$ ls']] },
  { type: 'session.changed', sessionId: 's', set: { state: 'running' }, unset: ['statusLine'] },
  {
    type: 'daemon.paths',
    addresses: ['192.168.1.20:7337'],
    relay: 'wss://br.relay.remoteharness.app',
    relays: [],
  },
  {
    type: 'devices.result',
    replyTo: '1',
    devices: [
      {
        id: 'abcd',
        name: 'iPhone',
        platform: 'ios',
        pairedAt: '2026-10-25T10:00:00.000Z',
        lastSeen: null,
        current: true,
      },
    ],
  },
  { type: 'permissions.result', replyTo: '1', requests: [] },
  {
    type: 'changes.result',
    replyTo: '1',
    root: '/w',
    branch: 'main',
    files: [
      {
        path: 'src/a.ts',
        oldPath: null,
        status: 'modified',
        added: 3,
        deleted: 1,
        binary: false,
        generated: false,
        untracked: false,
      },
      {
        path: 'new.ts',
        oldPath: 'old.ts',
        status: 'renamed',
        added: 0,
        deleted: 0,
        binary: false,
        generated: false,
        untracked: false,
      },
    ],
    remote: 'https://github.com/acme/app.git',
    defaultBranch: 'main',
    unpushed: 2,
    gh: true,
  },
  {
    type: 'changes.result',
    replyTo: '1',
    root: null,
    branch: null,
    files: [],
    remote: null,
    defaultBranch: null,
    unpushed: 0,
    gh: false,
  },
  { type: 'changes.committed', replyTo: '1', commit: 'abc1234', branch: 'fix-a' },
  {
    type: 'changes.pushed',
    replyTo: '1',
    branch: 'fix-a',
    compareUrl: 'https://github.com/acme/app/compare/fix-a?expand=1',
  },
  { type: 'changes.pushed', replyTo: '1', branch: 'fix-a', compareUrl: null },
  { type: 'changes.prOpened', replyTo: '1', url: 'https://github.com/acme/app/pull/1' },
  { type: 'changes.generated', replyTo: '1', title: 'Fix a', body: '' },
  {
    type: 'changes.diffResult',
    replyTo: '1',
    path: 'src/a.ts',
    offset: 0,
    total: 3,
    lines: ['diff --git a/src/a.ts b/src/a.ts', '@@ -1 +1 @@', '+x'],
    binary: false,
  },
  {
    type: 'rules.result',
    replyTo: '1',
    files: [
      {
        file: '/p/.claude/settings.local.json',
        scope: 'project',
        profileId: null,
        project: '/p',
        rules: [
          {
            origin: 'app',
            rule: 'Bash(pnpm test:*)',
            ruleId: 'a1b2c3d4',
            createdAt: '2026-10-25T10:00:00.000Z',
          },
          { origin: 'hand', rule: 'Bash(ls:*)' },
        ],
      },
    ],
  },
  {
    type: 'approvals.result',
    replyTo: '1',
    entries: [
      {
        id: 'e1',
        at: '2026-10-25T10:00:00.000Z',
        action: 'allow',
        always: true,
        device: { id: 'dev1', name: 'Pixel 9' },
        sessionId: 's',
        folder: 'app',
        tool: 'Bash',
        target: 'pnpm test',
        rule: 'Bash(pnpm test:*)',
        ruleId: 'a1b2c3d4',
      },
      {
        id: 'e2',
        at: '2026-10-25T10:01:00.000Z',
        action: 'delete',
        device: null,
        sessionId: null,
        folder: null,
        tool: 'Bash',
        target: null,
        rule: 'Bash(ls:*)',
        ruleId: null,
      },
    ],
  },
  {
    type: 'pairing.code',
    replyTo: '1',
    url: 'remoteharness://pair?v=2',
    expiresAt: '2026-10-25T10:05:00.000Z',
  },
  {
    type: 'permission.request',
    request: {
      requestId: 'r',
      sessionId: 's',
      profileId: 'claudin',
      tool: 'Bash',
      input: { command: 'ls' },
      suggestedRule: 'Bash(ls:*)',
      rules: true,
      defaultScope: 'project',
      createdAt: 'now',
      expiresAt: 'later',
    },
  },
  {
    type: 'permission.request',
    request: {
      requestId: 'r',
      sessionId: 's',
      profileId: 'claudin',
      tool: 'AskUserQuestion',
      input: {},
      suggestedRule: null,
      rules: true,
      defaultScope: 'project',
      createdAt: 'now',
      expiresAt: 'later',
      interaction: {
        kind: 'question',
        title: null,
        questions: [
          {
            question: 'Which database?',
            header: 'DB',
            kind: 'choice',
            options: [{ label: 'Postgres', description: null }],
            multiSelect: false,
          },
        ],
      },
      terminal: true,
    },
  },
  { type: 'permission.resolved', requestId: 'r', sessionId: 's', outcome: 'expired' },
  {
    type: 'subagent.updated',
    sessionId: 's',
    subagent: {
      agentId: 'a',
      agentType: null,
      description: null,
      state: 'running',
      updatedAt: 'now',
      startedAt: null,
      toolCount: 0,
    },
  },
  {
    type: 'subagent.updated',
    sessionId: 's',
    subagent: {
      agentId: 'b',
      agentType: 'Explore',
      description: 'Find usages',
      state: 'done',
      outcome: 'failed',
      updatedAt: 'now',
      startedAt: 'earlier',
      toolCount: 3,
    },
  },
  { type: 'files.results', replyTo: '1', query: 'q', items: [{ path: 'src/', kind: 'dir' }] },
  {
    type: 'commands.results',
    replyTo: '1',
    items: [{ name: 'clear', description: '', source: 'builtin', interactive: false, prefix: '/' }],
  },
  {
    type: 'projects.results',
    replyTo: '1',
    items: [{ cwd: '/tmp', lastUsedAt: 'now', branch: 'main', sessions: 2 }],
  },
  {
    type: 'models.results',
    replyTo: '1',
    profileId: 'work',
    models: [
      {
        id: 'anthropic/claude-sonnet-5.5',
        name: 'Claude Sonnet 5.5',
        contextLength: 200000,
        promptPrice: 3,
        completionPrice: 15,
        tools: true,
        reasoning: true,
        caching: true,
      },
    ],
    fetchedAt: 'now',
    stale: false,
  },
  { type: 'provider.info', replyTo: '1', profileId: 'work', hasKey: true, credits: { total: 50, used: 7.9 } },
  { type: 'provider.info', replyTo: '1', profileId: 'work', hasKey: false, credits: null },
  {
    type: 'directories.results',
    replyTo: '1',
    path: '/home/me/work',
    parent: '/home/me',
    home: '/home/me',
    items: [{ name: 'api', path: '/home/me/work/api', git: true }],
    truncated: false,
  },
  {
    type: 'directories.results',
    replyTo: '1',
    path: '/home/me',
    parent: null,
    home: '/home/me',
    items: [],
    truncated: true,
  },
  {
    type: 'diagnostics.result',
    replyTo: '1',
    daemonVersion: '0.12.0',
    errors: [{ at: '2026-10-19T12:00:00.000Z', type: 'session.start', code: 'invalid_cwd' }],
  },
  { type: 'diagnostics.result', replyTo: '1', daemonVersion: '0.12.0', errors: [] },
  {
    type: 'diagnostics.logs.result',
    replyTo: '1',
    files: [{ name: 'daemon.log', text: '{"msg":"daemon started"}\n', truncated: true }],
  },
  { type: 'mute.updated', muted: { profiles: ['claudin'], sessions: [] } },
  {
    type: 'schedules.result',
    replyTo: '1',
    schedules: [
      {
        id: 'sch1',
        title: 'Daily summary',
        prompt: 'Summarize yesterday',
        target: { kind: 'session', sessionId: 's' },
        when: { kind: 'repeat', time: '09:00', days: [1, 2, 3, 4, 5] },
        enabled: true,
        createdAt: '2026-11-01T10:00:00.000Z',
        updatedAt: '2026-11-01T10:00:00.000Z',
        lastRun: { at: '2026-11-02T12:00:00.000Z', outcome: 'missed', error: null, sessionId: null },
        nextRunAt: '2026-11-03T12:00:00.000Z',
      },
    ],
  },
  { type: 'schedules.updated', schedules: [] },
  {
    type: 'daemon.update.info',
    replyTo: '1',
    info: {
      current: '0.12.0',
      channel: 'main',
      checkedAt: '2026-10-19T10:00:00.000Z',
      checking: false,
      available: { version: '0.13.0', commit: 'abc1234', downgrade: false },
      blocked: null,
      busy: true,
      run: {
        channel: 'main',
        from: '0.12.0',
        to: '0.13.0',
        commit: 'abc1234',
        step: 'failed',
        error: 'build failed',
        rolledBack: true,
        startedAt: '2026-10-19T10:01:00.000Z',
        finishedAt: '2026-10-19T10:03:00.000Z',
      },
    },
  },
  {
    type: 'daemon.update.info',
    info: {
      current: '0.12.0',
      channel: 'development',
      checkedAt: null,
      checking: true,
      available: null,
      blocked: 'not-installer',
      busy: false,
      run: null,
    },
  },
  {
    type: 'limits.updated',
    limits: {
      profileId: 'claudin',
      fiveHour: { percent: 41, resetsAt: 1_792_000_000_000 },
      sevenDay: null,
      updatedAt: '2026-10-18T00:00:00Z',
    },
  },
  { type: 'checkout.info', replyTo: '1', checkout: { root: '/tmp', branch: null }, peers: [] },
  { type: 'checkout.info', replyTo: '1', checkout: null, peers: [{ id: 's', title: 'x' }] },
  {
    type: 'checkout.info',
    replyTo: '1',
    checkout: { root: '/tmp', branch: 'main' },
    peers: [],
    worktreeCopy: { localSettings: true, include: ['.env'] },
  },
  { type: 'attachment.uploaded', replyTo: '1', attachmentId: 'a1' },
  { type: 'transcript.image', replyTo: '1', imageId: '12.0', mediaType: 'image/png', data: 'iVBORw0KGgo=' },
  {
    type: 'machine.permissions.results',
    replyTo: '1',
    permissions: [
      {
        id: 'folderAccess',
        status: 'denied',
        entries: [
          { path: '/Users/u/Desktop', status: 'allowed' },
          { path: '/Users/u/work/api', status: 'denied' },
        ],
      },
      { id: 'fullDiskAccess', status: 'not_available' },
      { id: 'keychain', status: 'allowed' },
    ],
  },
  { type: 'machine.permissions.results', replyTo: '1', permissions: [] },
]

describe('client messages', () => {
  test.each(clientSamples)('parses $type', (msg) => {
    const result = parseClientMessage(JSON.stringify(msg))
    expect(result).toEqual({ ok: true, value: msg })
  })

  test('rejects missing required field without throwing', () => {
    const result = parseClientMessage('{"type":"session.input","id":"1"}')
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.error.code).toBe('bad_request')
      expect(result.error.id).toBe('1')
      expect(result.error.type).toBe('session.input')
    }
  })

  test('rejects invalid JSON, with no type to report', () => {
    const result = parseClientMessage('{oops')
    expect(result).toMatchObject({ ok: false, error: { code: 'bad_request' } })
    expect(result.ok ? undefined : result.error.type).toBeUndefined()
  })

  test('rejects unknown type, reporting it for logging even though it is invalid', () => {
    expect(parseClientMessage({ type: 'nope', id: '1' })).toMatchObject({
      ok: false,
      error: { code: 'unknown_type', type: 'nope' },
    })
    const result = parseClientMessage({ type: 42, id: '1' })
    expect(result.ok ? undefined : result.error.type).toBeUndefined()
  })

  test('a session name is trimmed, one line and at most 80 characters', () => {
    const start = (name: string) =>
      parseClientMessage({ type: 'session.start', id: '1', profileId: 'p', cwd: '/tmp', name })
    expect(start('  Login  ')).toMatchObject({ ok: true, value: { name: 'Login' } })
    expect(start('a\nb').ok).toBe(false)
    expect(start('a\tb').ok).toBe(false)
    expect(start('   ').ok).toBe(false)
    expect(start('x'.repeat(80)).ok).toBe(true)
    expect(start('x'.repeat(81)).ok).toBe(false)
  })

  test('a first prompt is never empty', () => {
    const start = (prompt: string) =>
      parseClientMessage({ type: 'session.start', id: '1', profileId: 'p', cwd: '/tmp', prompt })
    expect(start('Review the open PR')).toMatchObject({ ok: true, value: { prompt: 'Review the open PR' } })
    expect(start('')).toMatchObject({ ok: false, error: { code: 'bad_request' } })
  })

  test('shell commands: trimmed, bounded, never empty', () => {
    const run = (command: string) =>
      parseClientMessage({ type: 'command.run', id: '1', sessionId: 's', command })
    expect(run('  ls -la  ')).toMatchObject({ ok: true, value: { command: 'ls -la' } })
    expect(run('   ').ok).toBe(false)
    expect(run('x'.repeat(4000)).ok).toBe(true)
    expect(run('x'.repeat(4001)).ok).toBe(false)
    expect(
      parseServerMessage({
        type: 'command.exit',
        runId: 'r',
        exitCode: 0,
        signal: null,
        reason: 'killed',
        durationMs: 1,
        truncated: false,
      }).ok,
    ).toBe(false)
  })

  test('strips unknown fields', () => {
    const result = parseClientMessage({ type: 'ping', id: '1', extra: true })
    expect(result).toEqual({ ok: true, value: { type: 'ping', id: '1' } })
  })

  test('accepts any key string (the daemon enforces the allow list)', () => {
    expect(parseClientMessage({ type: 'session.key', id: '1', sessionId: 's', key: 'C-z' }).ok).toBe(true)
  })

  test('session.input defaults to immediate delivery and refuses unknown modes', () => {
    const parsed = parseClientMessage({ type: 'session.input', id: '1', sessionId: 's', text: 'hi' })
    expect(parsed.ok && parsed.value.type === 'session.input' ? parsed.value.mode : null).toBe('now')
    expect(
      parseClientMessage({ type: 'session.input', id: '1', sessionId: 's', text: 'hi', mode: 'later' }).ok,
    ).toBe(false)
  })

  test('transcript.search defaults its page size and bounds the query', () => {
    const parsed = parseClientMessage({ type: 'transcript.search', id: '1', query: 'pool' })
    expect(parsed.ok && parsed.value.type === 'transcript.search' ? parsed.value.limit : null).toBe(20)
    expect(parseClientMessage({ type: 'transcript.search', id: '1', query: '' }).ok).toBe(false)
    expect(parseClientMessage({ type: 'transcript.search', id: '1', query: 'a'.repeat(201) }).ok).toBe(false)
    expect(parseClientMessage({ type: 'transcript.search', id: '1', query: 'pool', limit: 51 }).ok).toBe(
      false,
    )
  })

  test('worktree actions are a closed set', () => {
    expect(
      parseClientMessage({ type: 'worktree.cleanup', id: '1', sessionId: 's', action: 'wipe' }),
    ).toMatchObject({
      ok: false,
      error: { code: 'bad_request' },
    })
    expect(parseClientMessage({ type: 'session.close', id: '1', sessionId: 's', worktree: 'keep' }).ok).toBe(
      false,
    )
  })

  test('live status props carry only the allowed fields', () => {
    const props = { title: 'Work', state: 'working', status: 'Working', step: '', tools: '', startedAt: 1 }
    const full = {
      ...props,
      host: 'mac',
      session: 'Fix login',
      path: '~/app',
      recent: ['Bash · running a command'],
      ago: '{time} ago',
      changedAt: 2,
      endedAt: 3,
      glyphs: ['⌘'],
      pending: { requestId: 'r1', tool: 'Bash', allow: 'Allow', deny: 'Deny' },
      hint: '',
      tasks: '2 subagents · 1 background task',
      current: 'Bash · pnpm test',
      progress: { done: 3, total: 7 },
      activity: 'Running tests…',
      task: 'Implementing the login screen',
      notifiedAt: 4,
      summary: '2 working · 1 waiting',
      steps: 5,
      link: 'claude-remote://session/s1',
      labels: {
        working: 'working',
        waiting: 'waiting',
        total: 'total',
        notified: 'notified',
        finished: 'finished',
        open: 'Open',
      },
      agent: 'codex',
    }
    expect(LiveStatusPropsSchema.parse({ ...full, prompt: 'secret' })).toEqual(full)
    // An agent this app does not know reads as absent, like `Session.agent`.
    expect(LiveStatusPropsSchema.parse({ ...full, agent: 'other' }).agent).toBeUndefined()
    expect(LiveStatusPropsSchema.parse(props).agent).toBeUndefined()
    expect(LiveStatusPropsSchema.safeParse({ ...full, progress: { done: 1, total: 0 } }).success).toBe(false)
    // The pending request carries identifiers and labels only.
    expect(
      LiveStatusPropsSchema.parse({ ...full, pending: { ...full.pending, input: { command: 'rm' } } })
        .pending,
    ).toEqual(full.pending)
    expect(LiveStatusPropsSchema.safeParse({ ...props, state: 'error' }).success).toBe(false)
  })

  test('the turn duration reads in words: seconds, minutes, then hours', () => {
    expect(liveTurnDuration(40_000)).toBe('40 s')
    expect(liveTurnDuration(59_900)).toBe('1 min')
    expect(liveTurnDuration(12 * 60_000 + 30_000)).toBe('12 min')
    expect(liveTurnDuration(65 * 60_000)).toBe('1 h 05 min')
    expect(liveTurnDuration(2 * 3_600_000)).toBe('2 h')
    expect(liveTurnDuration(-5)).toBe('0 s')
  })

  test('the working mark lights one more wave per step, then starts over (#667)', () => {
    expect([1, 2, 3, 4, 5, 6, 7].map(liveWaves)).toEqual([1, 2, 3, 1, 2, 3, 1])
    // No steps (older daemons, the app's own updates): the full mark.
    expect(liveWaves(0)).toBe(3)
    expect(liveWaves(-1)).toBe(3)
    expect(liveWaves(Number.NaN)).toBe(3)
  })

  test('steps default to 0 for older senders', () => {
    const props = LiveStatusPropsSchema.parse({
      title: 'Work',
      state: 'working',
      status: 'Working',
      step: '',
      tools: '',
      startedAt: 1,
    })
    expect(props.steps).toBe(0)
    expect(LiveStatusPropsSchema.safeParse({ ...props, steps: -1 }).success).toBe(false)
  })

  test('the Android title starts with the agent name when the props carry one', () => {
    const props = LiveStatusPropsSchema.parse({
      title: 'Work',
      state: 'done',
      status: 'Done',
      step: '',
      tools: '',
      startedAt: 1,
      session: 'Fix login',
      activity: 'Finished after 4 min',
      agent: 'codex',
    })
    expect(liveNotificationText(props)).toEqual({
      title: 'Codex · Fix login · Done',
      body: 'Finished after 4 min',
    })
    expect(liveNotificationText({ ...props, agent: undefined }).title).toBe('Fix login · Done')
  })

  test('live status props carry the app palette when the registration had one', () => {
    const props = { title: 'Work', state: 'working', status: 'Working', step: '', tools: '', startedAt: 1 }
    const palette = {
      background: '#0D0D0D',
      text: '#E8E6E3',
      textMuted: '#8A8784',
      accent: '#E8A33D',
      success: '#7FB069',
      warning: '#F3DC7A',
    }
    expect(LiveStatusPropsSchema.parse({ ...props, palette }).palette).toEqual(palette)
    expect(LiveStatusPropsSchema.parse(props).palette).toBeUndefined()
    expect(
      LiveStatusPropsSchema.safeParse({ ...props, palette: { ...palette, accent: 'amber' } }).success,
    ).toBe(false)
    const register = { type: 'live.register', id: '1', sessionId: 's', platform: 'ios', fcmToken: 'tok' }
    expect(parseClientMessage({ ...register, palette })).toMatchObject({ ok: true, value: { palette } })
    expect(parseClientMessage({ ...register, palette: { accent: '#E8A33D' } }).ok).toBe(false)
  })

  test('live status props from older daemons get defaults', () => {
    const props = { title: 'Work', state: 'done', status: 'Done', step: '', tools: '', startedAt: 1 }
    expect(LiveStatusPropsSchema.parse(props)).toEqual({
      ...props,
      host: '',
      session: '',
      path: '',
      recent: [],
      ago: '',
      changedAt: 0,
      endedAt: null,
      glyphs: [],
      pending: null,
      hint: '',
      tasks: '',
      current: '',
      progress: null,
      activity: '',
      task: '',
      notifiedAt: 0,
      summary: '',
      steps: 0,
      link: '',
      labels: null,
    })
  })

  test('live.register carries the opt-in current task', () => {
    const register = { type: 'live.register', id: '1', sessionId: 's', platform: 'ios', fcmToken: 'tok' }
    expect(parseClientMessage({ ...register, showTask: true })).toMatchObject({
      ok: true,
      value: { showTask: true },
    })
    const parsed = parseClientMessage(register)
    expect(parsed.ok && parsed.value.type === 'live.register' ? parsed.value.showTask : 'x').toBeUndefined()
  })

  test('Android data messages carry the event and validated props', () => {
    const props = { title: 'Work', state: 'waiting', status: 'Waiting', step: '', tools: '', startedAt: 1 }
    const parsed = LiveDataMessageSchema.parse({ event: 'update', props: { ...props, prompt: 'secret' } })
    expect(parsed.props).not.toHaveProperty('prompt')
    expect(LiveDataMessageSchema.safeParse({ event: 'start', props }).success).toBe(false)
  })

  test('Android notification text: session and state, then the state line with the glyphs', () => {
    const props = LiveStatusPropsSchema.parse({
      title: 'Work',
      state: 'working',
      status: 'Working',
      step: 'running a command',
      tools: '3 tools',
      startedAt: 1,
      glyphs: ['⌘', '✎'],
    })
    expect(liveNotificationText(props)).toEqual({
      title: 'Work · Working',
      body: 'running a command · 3 tools · ✎ ⌘',
    })
    // The current step replaces the category; the progress and the counts follow it.
    expect(
      liveNotificationText({
        ...props,
        current: 'Bash · pnpm test',
        progress: { done: 3, total: 7 },
        tasks: '2 subagents',
      }).body,
    ).toBe('Bash · pnpm test · ☑ 3/7 · 2 subagents · 3 tools · ✎ ⌘')
    // The phrase leads the body; an opted-in task replaces it.
    expect(liveNotificationText({ ...props, activity: 'Running tests…' }).body).toBe(
      'Running tests… · running a command · 3 tools · ✎ ⌘',
    )
    expect(liveNotificationText({ ...props, activity: 'Running tests…', task: 'Fix login' }).body).toBe(
      'Fix login · running a command · 3 tools · ✎ ⌘',
    )
    expect(liveNotificationText({ ...props, session: 'Fix login', step: '', tools: '', glyphs: [] })).toEqual(
      {
        title: 'Fix login · Working',
        body: 'Working',
      },
    )
  })

  test('relay URLs must be HTTPS', () => {
    const msg = {
      type: 'device.register',
      id: '1',
      fcmToken: 't',
      relay: { url: 'http://relay.example', grant: 'g' },
    }
    expect(parseClientMessage(msg).ok).toBe(false)
  })

  test('rejects an unknown device platform', () => {
    expect(parseClientMessage({ type: 'device.register', id: '1', fcmToken: 't', platform: 'web' }).ok).toBe(
      false,
    )
  })

  test('rejects an attachment type Claude cannot read', () => {
    const msg = { type: 'attachment.upload', id: '1', sessionId: 's', mimeType: 'application/pdf', data: 'x' }
    expect(parseClientMessage(msg)).toMatchObject({ ok: false, error: { code: 'bad_request' } })
  })

  test('limits attachments per prompt', () => {
    const msg = {
      type: 'session.input',
      id: '1',
      sessionId: 's',
      text: '',
      attachmentIds: ['1', '2', '3', '4', '5'],
    }
    expect(parseClientMessage(msg)).toMatchObject({ ok: false, error: { code: 'bad_request' } })
  })

  test('applies defaults', () => {
    const result = parseClientMessage({ type: 'files.search', id: '1', sessionId: 's', query: 'a' })
    expect(result).toMatchObject({ ok: true, value: { limit: 20 } })
  })

  test('caps the directory listing limit', () => {
    expect(parseClientMessage({ type: 'directories.list', id: '1', path: '~' })).toMatchObject({
      ok: true,
      value: { limit: 200 },
    })
    expect(parseClientMessage({ type: 'directories.list', id: '1', path: '~', limit: 501 })).toMatchObject({
      ok: false,
      error: { code: 'bad_request' },
    })
  })

  test('daemon.update.start needs a known channel', () => {
    expect(parseClientMessage({ type: 'daemon.update.start', id: '1', channel: 'beta' })).toMatchObject({
      ok: false,
      error: { code: 'bad_request' },
    })
    expect(parseClientMessage({ type: 'daemon.update.start', id: '1' })).toMatchObject({ ok: false })
  })
})

describe('server messages', () => {
  test.each(serverSamples)('parses $type', (msg) => {
    const result = parseServerMessage(JSON.stringify(msg))
    expect(result.ok).toBe(true)
  })

  test('commands without a prefix (older daemons) run with "/"', () => {
    const result = parseServerMessage({
      type: 'commands.results',
      replyTo: '1',
      items: [
        { name: 'clear', description: '', source: 'builtin' },
        { name: 'hatch-pet', description: '', source: 'profile', prefix: '$' },
      ],
    })
    expect(result.ok && result.value.type === 'commands.results' && result.value.items).toEqual([
      { name: 'clear', description: '', source: 'builtin', interactive: false, prefix: '/' },
      { name: 'hatch-pet', description: '', source: 'profile', interactive: false, prefix: '$' },
    ])
  })

  test('transcript entries without images (older daemons) get an empty list', () => {
    const base = { cursor: 1, index: 0, uuid: 'u', key: 'u:0', timestamp: null, isSidechain: false }
    const result = parseServerMessage({
      type: 'transcript.page',
      sessionId: 's',
      entries: [
        { ...base, kind: 'user', text: 'hi' },
        {
          ...base,
          index: 1,
          key: 'u:1',
          kind: 'tool_result',
          toolUseId: 't',
          content: '',
          isError: false,
          truncated: false,
        },
      ],
      hasMore: false,
      lineCount: 2,
    })
    expect(result.ok && result.value.type === 'transcript.page' && result.value.entries).toMatchObject([
      { kind: 'user', images: [] },
      { kind: 'tool_result', images: [] },
    ])
  })

  test('keeps image refs on prompts and tool results', () => {
    const ref = { id: '3.0', mediaType: 'image/png', bytes: 1024 }
    const result = parseServerMessage({
      type: 'transcript.entries',
      sessionId: 's',
      entries: [
        {
          cursor: 3,
          index: 0,
          uuid: 'u',
          key: 'u:0',
          timestamp: null,
          isSidechain: false,
          kind: 'user',
          text: '',
          images: [ref],
        },
      ],
    })
    expect(result).toMatchObject({ ok: true, value: { entries: [{ images: [ref] }] } })
    expect(
      parseServerMessage({ type: 'transcript.image', replyTo: '1', imageId: '3.0', mediaType: 'image/png' })
        .ok,
    ).toBe(false)
  })

  test('correlates replies by replyTo', () => {
    const result = parseServerMessage({ type: 'sessions.snapshot', replyTo: 'abc', sessions: [] })
    expect(result).toMatchObject({ ok: true, value: { replyTo: 'abc' } })
  })
})

describe('session status', () => {
  test('defaults to null for older daemons', () => {
    const { status: _omit, ...old } = session
    const result = parseServerMessage({ type: 'session.updated', session: old })
    expect(result).toMatchObject({ ok: true, value: { session: { status: null } } })
  })

  test('unknown items are null, not zero', () => {
    const status = { model: null, effort: null, context: null }
    const result = parseServerMessage({ type: 'session.updated', session: { ...session, status } })
    expect(result).toMatchObject({ ok: true, value: { session: { status } } })
  })
})

describe('session approval policy', () => {
  test('defaults to null for older daemons', () => {
    const { approvalPolicy: _omit, ...old } = session
    const result = parseServerMessage({ type: 'session.updated', session: old })
    expect(result).toMatchObject({ ok: true, value: { session: { approvalPolicy: null } } })
  })

  test('carries the Codex policy', () => {
    const result = parseServerMessage({
      type: 'session.updated',
      session: { ...session, agent: 'codex', approvalPolicy: 'on-request' },
    })
    expect(result).toMatchObject({ ok: true, value: { session: { approvalPolicy: 'on-request' } } })
  })
})

describe('permission request rules', () => {
  test('default to true for older daemons', () => {
    const result = parseServerMessage({
      type: 'permission.request',
      request: {
        requestId: 'r',
        sessionId: 's',
        profileId: 'cdx',
        tool: 'Bash',
        input: {},
        suggestedRule: null,
        defaultScope: 'project',
        createdAt: 'now',
        expiresAt: 'later',
      },
    })
    expect(result).toMatchObject({ ok: true, value: { request: { rules: true } } })
  })
})

describe('session permission profile', () => {
  test('defaults to null for older daemons', () => {
    const { permissionProfile: _omit, ...old } = session
    const result = parseServerMessage({ type: 'session.updated', session: old })
    expect(result).toMatchObject({ ok: true, value: { session: { permissionProfile: null } } })
  })

  test('carries the Codex profile', () => {
    const result = parseServerMessage({
      type: 'session.updated',
      session: { ...session, agent: 'codex', permissionProfile: ':workspace' },
    })
    expect(result).toMatchObject({ ok: true, value: { session: { permissionProfile: ':workspace' } } })
  })

  test('Codex presets never include full access', () => {
    expect(CodexPresetSchema.options).toEqual(['read-only', 'workspace'])
  })
})

describe('session checkout', () => {
  test('defaults to null for older daemons', () => {
    const { checkout: _omit, ...old } = session
    const result = parseServerMessage({ type: 'session.updated', session: old })
    expect(result).toMatchObject({ ok: true, value: { session: { checkout: null } } })
  })

  const at = (id: string, root: string | null, patch: Partial<Session> = {}): Session => ({
    ...session,
    id,
    checkout: root ? { root, branch: 'main' } : null,
    ...patch,
  })

  test('peers are the other live sessions in the same checkout', () => {
    const me = at('a', '/w/api')
    const all = [
      me,
      at('b', '/w/api'),
      at('c', '/w/api/.claude/worktrees/remote-1'),
      at('d', '/w/api', { state: 'ended' }),
      at('e', '/w/api', { controllable: false }),
      at('f', '/w/web'),
    ]
    expect(checkoutPeers(me, all).map((s) => s.id)).toEqual(['b'])
  })

  test('no peers outside git', () => {
    expect(checkoutPeers(at('a', null), [at('a', null), at('b', null)])).toEqual([])
  })
})

describe('agent ids', () => {
  const snapshot = (agent: string) =>
    parseServerMessage({ type: 'sessions.snapshot', replyTo: '1', sessions: [{ ...session, agent }] })

  test('a Gemini session keeps its agent', () => {
    expect(snapshot('gemini')).toMatchObject({ ok: true, value: { sessions: [{ agent: 'gemini' }] } })
  })

  test('an unknown agent reads as absent instead of rejecting the message', () => {
    const result = snapshot('future-cli')
    expect(result.ok).toBe(true)
    if (result.ok && result.value.type === 'sessions.snapshot')
      expect(result.value.sessions[0]?.agent).toBeUndefined()
  })

  test('an unknown agent on an auth.ok profile reads as absent', () => {
    const result = parseServerMessage({
      type: 'auth.ok',
      protocolVersion: 2,
      daemonVersion: '1.0.0',
      host: 'mac',
      profiles: [{ id: 'x', name: 'X', configDir: '/x', color: '#fff', agent: 'future-cli' }],
      defaultRuleScope: 'project',
      muted: { profiles: [], sessions: [] },
      push: { mode: 'relay' },
    })
    expect(result.ok).toBe(true)
    if (result.ok && result.value.type === 'auth.ok') expect(result.value.profiles[0]?.agent).toBeUndefined()
  })

  test('the config file keeps rejecting an unknown agent', () => {
    const parsed = ProfileSchema.safeParse({
      id: 'x',
      name: 'X',
      configDir: '/x',
      color: '#fff',
      agent: 'gemni',
    })
    expect(parsed.success).toBe(false)
  })
})

describe('the app build of each phone (#591)', () => {
  test('auth carries the app build; without it, or malformed, it is still accepted', () => {
    const withApp = parseClientMessage({
      type: 'auth',
      id: '1',
      protocolVersion: 2,
      app: { version: '1.2.2', runtime: 'a1b2c3', update: '0199f2d4-1c2b-7a3e-9b1f-2a3c4d5e6f70' },
    })
    expect(withApp).toMatchObject({
      ok: true,
      value: { app: { version: '1.2.2', runtime: 'a1b2c3', update: '0199f2d4-1c2b-7a3e-9b1f-2a3c4d5e6f70' } },
    })
    const without = parseClientMessage({ type: 'auth', id: '1', protocolVersion: 2 })
    expect(without.ok).toBe(true)
    if (without.ok && without.value.type === 'auth') expect(without.value.app).toBeUndefined()
    for (const app of [{ version: 42 }, { version: 'x'.repeat(33) }, 'v1.2.2', { runtime: 'a' }]) {
      const malformed = parseClientMessage({ type: 'auth', id: '1', protocolVersion: 2, app })
      expect(malformed.ok).toBe(true)
      if (malformed.ok && malformed.value.type === 'auth') expect(malformed.value.app).toBeUndefined()
    }
  })

  test('devices and diagnostics carry the last app build; older daemons send neither', () => {
    const device = {
      id: 'abcd',
      name: 'iPhone',
      platform: 'ios',
      pairedAt: '2026-10-25T10:00:00.000Z',
      lastSeen: null,
      current: true,
    }
    const listed = parseServerMessage({
      type: 'devices.result',
      replyTo: '1',
      devices: [{ ...device, app: { version: '1.2.2' } }, device],
    })
    expect(listed).toMatchObject({
      ok: true,
      value: { devices: [{ app: { version: '1.2.2' } }, { id: 'abcd' }] },
    })
    const diagnostics = parseServerMessage({
      type: 'diagnostics.result',
      replyTo: '1',
      daemonVersion: '1.2.3',
      errors: [],
      devices: [{ id: 'abcd', platform: 'ios', lastSeen: null, current: true, app: { version: '1.2.2' } }],
    })
    expect(diagnostics).toMatchObject({
      ok: true,
      value: { devices: [{ id: 'abcd', current: true, app: { version: '1.2.2' } }] },
    })
    const older = parseServerMessage({
      type: 'diagnostics.result',
      replyTo: '1',
      daemonVersion: '1.2.2',
      errors: [],
    })
    expect(older.ok).toBe(true)
  })
})

describe('device names (#592)', () => {
  test('devices.rename trims the name and keeps it to 1–64 characters', () => {
    expect(
      parseClientMessage({ type: 'devices.rename', id: '1', deviceId: 'abcd', name: "  Hanna's iPhone " }),
    ).toMatchObject({ ok: true, value: { name: "Hanna's iPhone" } })
    expect(
      parseClientMessage({ type: 'devices.rename', id: '1', deviceId: 'abcd', name: 'x'.repeat(64) }).ok,
    ).toBe(true)
    for (const name of ['', '   ', 'x'.repeat(65)])
      expect(parseClientMessage({ type: 'devices.rename', id: '1', deviceId: 'abcd', name })).toMatchObject({
        ok: false,
        error: { code: 'bad_request' },
      })
    expect(parseClientMessage({ type: 'devices.rename', id: '1', name: 'iPad' })).toMatchObject({
      ok: false,
      error: { code: 'bad_request' },
    })
  })
})

describe('pairing confirmation messages (#593)', () => {
  test('pairing.code carries the code ID; pairing.progress the state and, when presented, the six digits', () => {
    expect(
      parseServerMessage({
        type: 'pairing.code',
        replyTo: '1',
        url: 'remoteharness://pair?v=2',
        expiresAt: '2026-11-16T12:05:00.000Z',
        id: 'abc',
      }),
    ).toMatchObject({ ok: true, value: { id: 'abc' } })
    expect(
      parseServerMessage({
        type: 'pairing.code',
        replyTo: '1',
        url: 'x',
        expiresAt: '2026-11-16T12:05:00.000Z',
      }).ok,
    ).toBe(true)
    expect(
      parseServerMessage({ type: 'pairing.progress', id: 'abc', state: 'presented', code: '123456' }),
    ).toMatchObject({ ok: true, value: { state: 'presented', code: '123456' } })
    expect(parseServerMessage({ type: 'pairing.progress', id: 'abc', state: 'paired' }).ok).toBe(true)
    expect(parseServerMessage({ type: 'pairing.progress', id: 'abc', state: 'locked' }).ok).toBe(true)
    expect(
      parseServerMessage({ type: 'pairing.progress', id: 'abc', state: 'presented', code: '12a456' }).ok,
    ).toBe(false)
  })
})
