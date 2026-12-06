import { describe, expect, test } from 'vitest'
import { quickActionTarget } from './quick-actions'

describe('quick actions (#666)', () => {
  test('the static actions and a session', () => {
    expect(quickActionTarget({ type: 'newSession', url: '' })).toEqual({ kind: 'newSession' })
    expect(quickActionTarget({ type: 'waiting', url: '' })).toEqual({ kind: 'waiting' })
    expect(quickActionTarget({ type: 'session', url: 'remoteharness://session/abc%20d' })).toEqual({
      kind: 'session',
      sessionId: 'abc d',
    })
  })

  test('anything else goes nowhere', () => {
    expect(quickActionTarget(null)).toBeNull()
    expect(quickActionTarget({ type: 'session', url: 'https://example.com/session/x' })).toBeNull()
    expect(quickActionTarget({ type: 'session', url: 'remoteharness://session/' })).toBeNull()
    expect(quickActionTarget({ type: 'other', url: '' })).toBeNull()
  })
})
