import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, test } from 'vitest'

/** Touch sizes from the HIG (#648): 28 pt minimum, 44 pt for the decisions, 12 pt between them. */
const SRC = fileURLToPath(new URL('..', import.meta.url))
const read = (path: string) => readFileSync(`${SRC}/${path}`, 'utf8')

/** The cards that answer the agent, between the conversation and the composer (and the strip). */
const DECISION_CARDS = [
  'features/permissions/components/PermissionCard.tsx',
  'features/permissions/components/WaitingStrip.tsx',
  'features/permissions/components/PlanCard.tsx',
  'features/permissions/components/QuestionCard.tsx',
  'features/permissions/components/HandoverCard.tsx',
]

/** The opening tag of every `<Button …>` in `source` (props may hold `{…}` with `>` inside). */
function buttonTags(source: string): string[] {
  const tags: string[] = []
  for (const match of source.matchAll(/<Button\b/g)) {
    let depth = 0
    let end = match.index
    for (let i = match.index; i < source.length; i++) {
      const char = source[i]
      if (char === '{') depth++
      else if (char === '}') depth--
      else if (depth === 0 && char === '>') {
        end = i + 1
        break
      }
    }
    tags.push(source.slice(match.index, end))
  }
  return tags
}

describe('touch targets', () => {
  test('Button: compact stays over the minimum, tall reaches 44 pt', () => {
    const source = read('ui/Button.tsx')
    expect(source).toMatch(/base: \{\s*minHeight: 44,/)
    expect(source).toMatch(/compact: \{ minHeight: 34,/)
    expect(source).toMatch(/tall: \{ minHeight: 44 \}/)
  })

  test('chips are 36 pt tall', () => {
    expect(read('ui/Chip.tsx')).toMatch(/chip: \{\s*minHeight: 36,/)
  })

  test('the permission mode pills are 28 pt tall with touch area around them', () => {
    const source = read('features/mode/ModeSelector.tsx')
    expect(source).toMatch(/pill: \{\s*minHeight: 28,/)
    expect(source).toMatch(/const PILL_SLOP = 8\b/)
    expect(source.match(/styles\.pill/g)?.length).toBe(source.match(/hitSlop=\{PILL_SLOP\}/g)?.length)
  })

  test.each(DECISION_CARDS)('%s: compact answers are 44 pt tall and 12 pt apart', (path) => {
    const source = read(path)
    const compact = buttonTags(source).filter((tag) => /\bcompact\b/.test(tag))
    expect(compact.length).toBeGreaterThan(0)
    for (const tag of compact) expect(tag).toMatch(/\btall\b/)
    for (const [, gap] of source.matchAll(/(?:actions|stacked|column): \{[^}]*gap: (space\.\w+)/g)) {
      expect(gap).toBe('space.md')
    }
  })

  test('the session header actions are 12 pt apart', () => {
    expect(read('features/conversation/header-title.ts')).toMatch(/HEADER_ACTION_GAP = 12\b/)
    expect(read('app/(main)/session/[id]/index.tsx')).toMatch(/actions: \{[^}]*gap: HEADER_ACTION_GAP/)
  })
})
