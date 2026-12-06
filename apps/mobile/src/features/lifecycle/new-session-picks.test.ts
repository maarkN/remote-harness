import { beforeEach, describe, expect, test } from 'vitest'
import { handPick, takePick, useNewSessionPicks } from './new-session-picks'

describe('New session picks', () => {
  beforeEach(() => useNewSessionPicks.setState({ pick: null }))

  test('a pick is read once', () => {
    handPick({ kind: 'cwd', cwd: '~/code/app' })
    expect(takePick()).toEqual({ kind: 'cwd', cwd: '~/code/app' })
    expect(takePick()).toBeNull()
  })

  test('the latest pick wins', () => {
    handPick({ kind: 'model', model: 'a' })
    handPick({ kind: 'model', model: 'b' })
    expect(takePick()).toEqual({ kind: 'model', model: 'b' })
  })

  test('nothing to take when nothing was picked', () => {
    expect(takePick()).toBeNull()
  })
})
