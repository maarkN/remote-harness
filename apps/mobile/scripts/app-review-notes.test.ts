import { readFileSync } from 'node:fs'
import { DEMO_SESSIONS } from '@remote-harness/protocol/demo'
import { describe, expect, test } from 'vitest'
import enUS from '../src/core/i18n/locales/en-US'

/**
 * `store/app-review-notes.md`: the answer pasted into App Store Connect → App Review Information →
 * Notes (#725). The field takes 4,000 characters; 100 stay free for what replaces the placeholders
 * (the recording's link, the iPhone model, the iOS version).
 */
const NOTES_LIMIT = 3_900
const file = readFileSync(new URL('../store/app-review-notes.md', import.meta.url), 'utf8')

/** The fenced `text` block, as pasted. */
const notes = /```text\n([\s\S]*?)\n```/.exec(file)?.[1] ?? ''

function strings(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  if (!value || typeof value !== 'object') return []
  return Object.values(value).flatMap(strings)
}

/** What a quoted label may be: an en-US text of the app or a demo session title. */
const LABELS = new Set([...strings(enUS), ...DEMO_SESSIONS.map((session) => session.title)])

describe('App Review notes', () => {
  test('the notes text fits the Notes field with room for the placeholders', () => {
    expect(notes).not.toBe('')
    expect(notes.length).toBeLessThanOrEqual(NOTES_LIMIT)
    for (const placeholder of ['[MODEL]', '[iOS VERSION]', '[VIDEO LINK]'])
      expect(notes).toContain(placeholder)
  })

  test('every quoted label is a text the app shows', () => {
    const quoted = [...file.matchAll(/"([^"\n]+)"/g)].map((match) => match[1] ?? '')
    expect(quoted.length).toBeGreaterThan(0)
    expect(quoted.filter((label) => !LABELS.has(label))).toEqual([])
  })
})
