import type { TFunction } from '../../core/i18n/create'

export type SessionMenuAction =
  | 'terminal'
  | 'changes'
  | 'runCommand'
  | 'model'
  | 'subagents'
  | 'toggleKeyBar'
  | 'toggleHandsFree'
  | 'templates'
  | 'schedule'
  | 'find'
  | 'history'
  | 'toggleFollow'
  | 'toggleLiveFollow'
  | 'close'

export type SessionMenuItem = { key: SessionMenuAction; label: string; disabled: boolean }

export type SubagentCounts = { count: number; running: number }

/**
 * Items of the session "More options" menu. Without a tmux pane nothing can be sent to the session,
 * so the terminal, the model switch, the key bar and Close are disabled (with `disabledReason`); the
 * history and the follow toggle only affect the app, and Changes (the working tree, read by the daemon) works anyway. "Change model…" appears only for sessions whose
 * profile has a model provider (it sends `/model <id>`); subagents only when the session has some,
 * with their counts in the label. "Follow live status" appears when the daemon can follow sessions
 * (`liveFollow` is the current state), labeled by the action it takes. "Run command…" appears when
 * the daemon accepts shell commands (`commands`); it runs in the session's folder, pane or not.
 * "Hands-free" appears when the binary can speak (`handsFree` is its state), labeled by the action.
 * "Prompt templates…" opens the templates picker, which types into the composer, so it needs a pane too.
 * "Schedule a prompt…" appears when the daemon keeps schedules (`schedules`), with the session as the target.
 * "Find in conversation" opens the find bar; like the history, it only reads, so it stays enabled.
 */
export function sessionMenu(
  {
    controllable,
    keyBarVisible,
    following,
    subagents = { count: 0, running: 0 },
    provider = false,
    liveFollow = null,
    commands = false,
    handsFree = null,
    schedules = false,
  }: {
    controllable: boolean
    keyBarVisible: boolean
    following: boolean
    subagents?: SubagentCounts
    /** The session's profile routes through a model provider. */
    provider?: boolean
    /** This phone follows the session's live status; `null` when the daemon cannot follow. */
    liveFollow?: boolean | null
    /** The daemon accepts `command.run` (its `auth.ok` has `commands`). */
    commands?: boolean
    /** Hands-free is on; `null` when this binary cannot speak (no `expo-speech`). */
    handsFree?: boolean | null
    /** The daemon keeps scheduled prompts (its `auth.ok` has `schedules`). */
    schedules?: boolean
  },
  t: TFunction,
): { items: SessionMenuItem[]; disabledReason?: string } {
  const modelItems: SessionMenuItem[] = provider
    ? [{ key: 'model', label: t('sessionMenu.model'), disabled: !controllable }]
    : []
  const subagentItems: SessionMenuItem[] =
    subagents.count > 0
      ? [
          {
            key: 'subagents',
            label:
              subagents.running > 0
                ? t('sessionMenu.subagentsRunning', { n: subagents.count, running: subagents.running })
                : t('sessionMenu.subagents', { n: subagents.count }),
            disabled: false,
          },
        ]
      : []
  return {
    items: [
      { key: 'terminal', label: t('sessionMenu.terminal'), disabled: !controllable },
      ...(commands
        ? [{ key: 'runCommand' as const, label: t('sessionMenu.runCommand'), disabled: false }]
        : []),
      ...modelItems,
      ...subagentItems,
      {
        key: 'toggleKeyBar',
        label: keyBarVisible ? t('sessionMenu.hideKeys') : t('sessionMenu.showKeys'),
        disabled: !controllable,
      },
      ...(handsFree === null
        ? []
        : [
            {
              key: 'toggleHandsFree' as const,
              label: handsFree ? t('handsFree.menuOff') : t('handsFree.menu'),
              disabled: !controllable,
            },
          ]),
      { key: 'templates', label: t('sessionMenu.templates'), disabled: !controllable },
      ...(schedules
        ? [{ key: 'schedule' as const, label: t('sessionMenu.schedule'), disabled: !controllable }]
        : []),
      { key: 'find', label: t('sessionMenu.find'), disabled: false },
      { key: 'history', label: t('sessionMenu.history'), disabled: false },
      { key: 'changes', label: t('sessionMenu.changes'), disabled: false },
      {
        key: 'toggleFollow',
        label: following ? t('sessionMenu.stopFollowing') : t('sessionMenu.follow'),
        disabled: false,
      },
      ...(liveFollow === null
        ? []
        : [
            {
              key: 'toggleLiveFollow' as const,
              label: liveFollow ? t('sessionMenu.unfollowLive') : t('sessionMenu.followLive'),
              disabled: false,
            },
          ]),
      { key: 'close', label: t('sessionMenu.close'), disabled: !controllable },
    ],
    ...(controllable ? {} : { disabledReason: t('sessionMenu.readOnly') }),
  }
}

/** A cell of the session sheet's action grid (#563): the menu item plus its short label and toggle state. */
export type SessionSheetCell = SessionMenuItem & {
  key: Exclude<SessionMenuAction, 'close'>
  /** Under the icon; the full `label` is the accessible label. */
  short: string
  /** On / off for the toggles, `null` for plain actions. */
  active: boolean | null
}

/**
 * The session sheet's actions: the menu's items in its order as grid cells, and Close session set
 * apart (it goes at the bottom, in the danger color). Toggles carry their current state.
 */
export function sessionSheet(
  menu: { items: SessionMenuItem[]; disabledReason?: string },
  state: {
    keyBarVisible: boolean
    following: boolean
    liveFollow?: boolean | null
    handsFree?: boolean | null
  },
  t: TFunction,
): { cells: SessionSheetCell[]; close: SessionMenuItem | null; disabledReason?: string } {
  const active: Partial<Record<SessionMenuAction, boolean>> = {
    toggleKeyBar: state.keyBarVisible,
    toggleFollow: state.following,
    toggleLiveFollow: state.liveFollow === true,
    toggleHandsFree: state.handsFree === true,
  }
  const cells = menu.items
    .filter(
      (item): item is SessionMenuItem & { key: Exclude<SessionMenuAction, 'close'> } => item.key !== 'close',
    )
    .map((item) => ({ ...item, short: t(`sessionMenu.short.${item.key}`), active: active[item.key] ?? null }))
  return {
    cells,
    close: menu.items.find((item) => item.key === 'close') ?? null,
    ...(menu.disabledReason ? { disabledReason: menu.disabledReason } : {}),
  }
}
