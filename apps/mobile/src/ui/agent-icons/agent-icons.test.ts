import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { hasRegisteredIcon, REGISTERED_ICON_IDS } from './ids'
import { CLAUDE_PATH } from './paths'

/** The companies' marks the landing draws (`apps/web/src/agent-marks.ts`): never in the app (#723). */
const LANDING_MARKS = [
  ...readFileSync(new URL('../../../../web/src/agent-marks.ts', import.meta.url), 'utf8').matchAll(
    /<path d="([^"]+)"/g,
  ),
].map((match) => match[1] ?? '')

/** The sources that draw agent glyphs: this folder's icons and the Live Activity badges of `scripts/icons.mts`. */
const ICON_SOURCES = [
  ...readdirSync(new URL('.', import.meta.url))
    .filter((name) => /\.tsx?$/.test(name) && !name.endsWith('.test.ts'))
    .map((name) => ({ name, url: new URL(name, import.meta.url) })),
  { name: 'scripts/icons.mts', url: new URL('../../../scripts/icons.mts', import.meta.url) },
].map(({ name, url }) => ({ name, source: readFileSync(url, 'utf8') }))

describe('no company mark in the app (App Review 5.2.1)', () => {
  test('the landing has marks to compare with', () => {
    expect(LANDING_MARKS.length).toBeGreaterThan(5)
  })

  test("Claude Code's icon is not Anthropic's spark", () => {
    expect(LANDING_MARKS).not.toContain(CLAUDE_PATH)
  })

  test.each(ICON_SOURCES)('$name draws no landing mark', ({ source }) => {
    for (const mark of LANDING_MARKS) expect(source).not.toContain(mark)
  })
})

describe('hasRegisteredIcon', () => {
  test('true for every known agent and provider id', () => {
    for (const id of REGISTERED_ICON_IDS) expect(hasRegisteredIcon(id)).toBe(true)
    expect(REGISTERED_ICON_IDS).toEqual(['claude', 'codex', 'gemini', 'kimi', 'qwen', 'openrouter'])
  })

  test('false for an id without a registered icon', () => {
    expect(hasRegisteredIcon('some-future-agent')).toBe(false)
  })
})
