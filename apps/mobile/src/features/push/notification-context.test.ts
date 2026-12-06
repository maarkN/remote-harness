import { describe, expect, test } from 'vitest'
import {
  CONTEXT_SESSION_LIMIT,
  CONTEXT_TITLE_MAX,
  computerContext,
  EMPTY_CONTEXT,
  mergeContext,
  parseContext,
  pruneContext,
} from './notification-context'

const session = (id: string, title: string, minute = 0) => ({
  id,
  title,
  updatedAt: new Date(Date.UTC(2026, 11, 6, 10, minute)).toISOString(),
})

const request = (requestId: string, tool: string, input: Record<string, unknown>, minute = 0) => ({
  requestId,
  tool,
  input,
  createdAt: new Date(Date.UTC(2026, 11, 6, 10, minute)).toISOString(),
})

describe('notification context', () => {
  test('session titles and the short tool line of pending tool permissions only', () => {
    const part = computerContext(
      [session('s1', 'api-refactor'), session('s2', '   ')],
      [
        request('r1', 'Bash', { command: 'cd app && pnpm test --filter secret' }),
        request('r2', 'Edit', { file_path: '/Users/me/private/app.ts', old_string: 'token' }),
        {
          ...request('r3', 'AskUserQuestion', { questions: ['secret?'] }),
          interaction: { kind: 'question' as const, title: null, questions: [] },
        },
      ],
    )
    expect(part).toEqual({
      sessions: { s1: 'api-refactor' },
      requests: { r1: 'Bash · pnpm test', r2: 'Edit · app.ts' },
    })
    expect(JSON.stringify(part)).not.toContain('secret')
    expect(JSON.stringify(part)).not.toContain('private')
  })

  test('titles on one line and cut; the most recent sessions kept', () => {
    const long = computerContext([session('s1', `line one\nline ${'x'.repeat(200)}`)], [])
    expect(long.sessions.s1?.length).toBe(CONTEXT_TITLE_MAX)
    expect(long.sessions.s1?.startsWith('line one line')).toBe(true)
    const many = Array.from({ length: CONTEXT_SESSION_LIMIT + 5 }, (_, i) => session(`s${i}`, `t${i}`, i))
    const kept = computerContext(many, []).sessions
    expect(Object.keys(kept)).toHaveLength(CONTEXT_SESSION_LIMIT)
    expect(kept.s0).toBeUndefined()
    expect(kept[`s${CONTEXT_SESSION_LIMIT + 4}`]).toBe(`t${CONTEXT_SESSION_LIMIT + 4}`)
  })

  test('one computer replaced at a time; unpaired computers dropped', () => {
    const laptop = { sessions: { a: 'laptop' }, requests: {} }
    const desktop = { sessions: { b: 'desktop' }, requests: {} }
    let context = mergeContext(EMPTY_CONTEXT, 'laptop', laptop, ['laptop', 'desktop'])
    context = mergeContext(context, 'desktop', desktop, ['laptop', 'desktop'])
    expect(context.computers).toEqual({ laptop, desktop })
    const updated = { sessions: { a: 'renamed' }, requests: { r: 'Bash' } }
    expect(mergeContext(context, 'laptop', updated, ['laptop']).computers).toEqual({ laptop: updated })
    expect(mergeContext(context, 'gone', laptop, ['laptop']).computers).toEqual({ laptop })
    expect(pruneContext(context, ['desktop']).computers).toEqual({ desktop })
  })

  test('parses what it wrote and ignores anything else', () => {
    const context = mergeContext(EMPTY_CONTEXT, 'd', { sessions: { s: 't' }, requests: {} }, ['d'])
    expect(parseContext(JSON.stringify(context))).toEqual(context)
    expect(parseContext(null)).toEqual(EMPTY_CONTEXT)
    expect(parseContext('not json')).toEqual(EMPTY_CONTEXT)
    expect(parseContext('{"v":2,"computers":{}}')).toEqual(EMPTY_CONTEXT)
    expect(parseContext('{"v":1,"computers":{"d":{"sessions":{"s":1},"requests":{}}}}')).toEqual(
      EMPTY_CONTEXT,
    )
  })
})
