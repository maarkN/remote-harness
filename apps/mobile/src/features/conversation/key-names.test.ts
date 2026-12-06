import { ALLOWED_KEYS, LOCALES } from '@remote-harness/protocol'
import { describe, expect, test } from 'vitest'
import { createI18n } from '../../core/i18n/create'
import { keyAccessibilityName } from './key-names'

describe('keyAccessibilityName', () => {
  const en = createI18n('en-US').t

  test('names the keys whose label is a glyph', () => {
    expect(keyAccessibilityName('C-c', en)).toBe('Control-C')
    expect(keyAccessibilityName('Enter', en)).toBe('Return')
    expect(keyAccessibilityName('Up', en)).toBe('Up arrow')
    expect(keyAccessibilityName('BTab', en)).toBe('Shift-Tab')
    expect(keyAccessibilityName('BSpace', en)).toBe('Delete')
  })

  test('reads digits as themselves', () => {
    expect(keyAccessibilityName('1', en)).toBe('1')
    expect(keyAccessibilityName('9', en)).toBe('9')
  })

  test.each(LOCALES)('every key has a name in %s', (locale) => {
    const t = createI18n(locale).t
    for (const key of ALLOWED_KEYS) {
      const name = keyAccessibilityName(key, t)
      expect(name.trim(), key).not.toBe('')
      expect(name, key).not.toContain('a11y.keys')
    }
    expect(keyAccessibilityName('Up', createI18n('pt-BR').t)).toBe('Seta para cima')
  })
})
