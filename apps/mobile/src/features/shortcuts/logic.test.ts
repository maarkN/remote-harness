import { expect, test } from 'vitest'
import { createI18n } from '@/core/i18n/create'
import {
  ANSWER_SHORTCUTS,
  adjacentSessionId,
  answerGlyphs,
  backAction,
  cycleMode,
  findTarget,
  keyCommandTitles,
  nthSessionId,
  shortcutGlyph,
  shortcutSheet,
  toggleShortcutsSheet,
} from './logic'

/** Apple's standard shortcuts on letters (HIG, Keyboards › Standard keyboard shortcuts), plus ⌘D. */
const STANDARD_LETTER_SHORTCUTS = [
  '⌘A ⇧⌘A ⌘B ⌘C ⇧⌘C ⌥⌘C ⌃⌘C ⌘D ⌥⌘D ⌃⌘D ⌘E ⌘F ⌥⌘F ⌃⌘F ⌘G ⇧⌘G ⌘H ⌥⌘H ⌘I ⌥⌘I ⌘J ⌘M ⌥⌘M ⌘N',
  '⌘O ⌘P ⇧⌘P ⌘Q ⇧⌘Q ⌥⇧⌘Q ⌘S ⇧⌘S ⌘T ⌥⌘T ⌘U ⌘V ⇧⌘V ⌥⌘V ⌥⇧⌘V ⌃⌘V ⌘W ⇧⌘W ⌥⌘W ⌘X ⌘Z ⇧⌘Z',
].flatMap((row) => row.split(' '))
/** Same shortcut whatever the order the modifiers are written in. */
const normalized = (glyph: string) => [...glyph].sort().join('')

test('⌘⇧Y allows and ⌘⇧N denies the oldest tool permission', () => {
  expect(ANSWER_SHORTCUTS.map((s) => [s.decision, shortcutGlyph(s)])).toEqual([
    ['allow', '⌘⇧Y'],
    ['deny', '⌘⇧N'],
  ])
  expect(answerGlyphs(' / ')).toBe('⌘⇧Y / ⌘⇧N')
})

test('no answer shortcut is a standard system shortcut, ⌘A and ⌘D included', () => {
  const standard = new Set(STANDARD_LETTER_SHORTCUTS.map(normalized))
  for (const shortcut of ANSWER_SHORTCUTS) {
    expect(standard.has(normalized(shortcutGlyph(shortcut)))).toBe(false)
  }
  const glyphs = ANSWER_SHORTCUTS.map(shortcutGlyph)
  expect(glyphs).not.toContain('⌘A')
  expect(glyphs).not.toContain('⌘D')
  // ⌘⏎ belongs to the composer's send now.
  expect(ANSWER_SHORTCUTS.every((s) => s.modifiers.length > 1)).toBe(true)
})

test('cycleMode walks default → acceptEdits → plan → default and never reaches auto', () => {
  expect(cycleMode('default')).toBe('acceptEdits')
  expect(cycleMode('acceptEdits')).toBe('plan')
  expect(cycleMode('plan')).toBe('default')
  expect(cycleMode('auto')).toBe('default')
  expect(cycleMode('bypassPermissions')).toBe('default')
  expect(cycleMode(null)).toBe('default')
})

test('nthSessionId is 1-based and null past the end', () => {
  const ids = ['a', 'b', 'c']
  expect(nthSessionId(ids, 1)).toBe('a')
  expect(nthSessionId(ids, 3)).toBe('c')
  expect(nthSessionId(ids, 4)).toBeNull()
  expect(nthSessionId(ids, 0)).toBeNull()
  expect(nthSessionId([], 1)).toBeNull()
})

test('adjacentSessionId steps through the list without wrapping', () => {
  const ids = ['a', 'b', 'c']
  expect(adjacentSessionId(ids, 'b', 1)).toBe('c')
  expect(adjacentSessionId(ids, 'b', -1)).toBe('a')
  expect(adjacentSessionId(ids, 'c', 1)).toBeNull()
  expect(adjacentSessionId(ids, 'a', -1)).toBeNull()
  // A session filtered out of the list (hidden) has no neighbors.
  expect(adjacentSessionId(ids, 'x', 1)).toBeNull()
  expect(adjacentSessionId(ids, null, 1)).toBeNull()
})

test('backAction: sessions go to the list, the terminal keeps Esc, other screens go back', () => {
  expect(backAction('/', 'escape', false)).toBeNull()
  expect(backAction('/session/abc', 'escape', false)).toBe('list')
  expect(backAction('/session/abc', 'bracket', false)).toBe('list')
  expect(backAction('/session/abc/terminal', 'escape', false)).toBeNull()
  expect(backAction('/session/abc/terminal', 'bracket', false)).toBe('back')
  expect(backAction('/session/abc/agent/xyz', 'escape', false)).toBe('back')
  expect(backAction('/settings', 'escape', false)).toBe('back')
  expect(backAction('/new', 'bracket', false)).toBe('back')
})

test('backAction: Esc leaves a focused field first, ⌘[ goes back from it', () => {
  expect(backAction('/session/abc', 'escape', true)).toBe('blur')
  expect(backAction('/', 'escape', true)).toBe('blur')
  expect(backAction('/session/abc', 'bracket', true)).toBe('list')
  // On the terminal screen Esc belongs to tmux, focused field or not.
  expect(backAction('/session/abc/terminal', 'escape', true)).toBeNull()
})

test('the shortcuts sheet has a translated label for every entry in every language', () => {
  for (const lang of ['en-US', 'pt-BR', 'es-ES'] as const) {
    const { t } = createI18n(lang)
    const groups = shortcutSheet(t)
    expect(groups.length).toBe(3)
    for (const group of groups) {
      expect(group.title).not.toMatch(/^shortcuts\./)
      for (const item of group.items) {
        expect(item.keys.length).toBeGreaterThan(0)
        expect(item.label).not.toMatch(/^shortcuts\./)
      }
    }
  }
  const en = shortcutSheet(createI18n('en-US').t)
  const keys = en.flatMap((g) => g.items.map((i) => i.keys))
  expect(keys).toContain('⌘⇧O')
  expect(keys).toContain('⌘⇧Y ⌘⇧N')
  expect(keys).toContain('⌘F')
  expect(keys).toContain('⌘G ⇧⌘G')
  expect(keys).toContain('⌘K ⌥⌘F')
  expect(keys.join(' ')).not.toMatch(/⌘A|⌘D/)
})

test('⌘/ closes its own sheet and never opens over another one', () => {
  expect(toggleShortcutsSheet(false, false)).toBe(true)
  expect(toggleShortcutsSheet(true, true)).toBe(false)
  expect(toggleShortcutsSheet(false, true)).toBe(false)
})

test('findTarget: only the conversation route finds in it; elsewhere ⌘F searches the list', () => {
  expect(findTarget('/session/abc')).toBe('abc')
  expect(findTarget('/session/abc/')).toBe('abc')
  expect(findTarget('/session/abc/terminal')).toBeNull()
  expect(findTarget('/session/abc/changes')).toBeNull()
  expect(findTarget('/')).toBeNull()
  expect(findTarget('/settings')).toBeNull()
})

const TITLE_KEYS = {
  command: 1,
  shift: 2,
  controlCommand: 4,
  optionCommand: 8,
  up: 'up',
  down: 'down',
  enter: '\r',
}

test('keyCommandTitles: one translated title per shortcut with a modifier, in every language', () => {
  for (const lang of ['en-US', 'pt-BR', 'es-ES'] as const) {
    const titled = keyCommandTitles(createI18n(lang).t, TITLE_KEYS)
    const ids = titled.map((c) => `${c.input}|${c.modifierFlags}`)
    expect(new Set(ids).size).toBe(ids.length)
    for (const combo of titled) {
      expect(combo.modifierFlags).not.toBe(0)
      expect(combo.title).not.toMatch(/^(shortcuts|common)\./)
      expect(combo.title.length).toBeGreaterThan(0)
    }
  }
  const en = keyCommandTitles(createI18n('en-US').t, TITLE_KEYS)
  const title = (input: string, flags: number) =>
    en.find((c) => c.input === input && c.modifierFlags === flags)?.title
  expect(title('f', 1)).toBe('Find')
  expect(title('g', 1)).toBe('Older match')
  expect(title('g', 3)).toBe('Newer match')
  expect(title('3', 1)).toBe('Session 3')
  expect(title('y', 3)).toBe('Allow the oldest permission')
  expect(title('f', 8)).toBe('Search sessions')
})

test('keyCommandTitles: no Option or Control titles where those modifiers do not exist (Android)', () => {
  const titled = keyCommandTitles(createI18n('en-US').t, {
    ...TITLE_KEYS,
    controlCommand: undefined,
    optionCommand: undefined,
  })
  expect(titled.every((c) => (c.modifierFlags & (4 | 8)) === 0)).toBe(true)
})
