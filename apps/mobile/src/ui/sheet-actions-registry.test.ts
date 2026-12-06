import { describe, expect, test } from 'vitest'
import { createActionsRegistry } from './sheet-actions-registry'

describe('sheet actions registry (#650)', () => {
  test('nothing to draw until a form registers', () => {
    const registry = createActionsRegistry<string>()
    expect(registry.active()).toBeNull()
    expect(registry.set('a', 'schedule')).toBe('schedule')
  })

  test('updates keep a form in its place', () => {
    const registry = createActionsRegistry<string>()
    registry.set('a', 'schedule')
    registry.set('b', 'template')
    expect(registry.set('a', 'schedule, edited')).toBe('template')
  })

  test('the latest form to show its actions wins, and the one it covered comes back', () => {
    const registry = createActionsRegistry<string>()
    registry.set('schedule', 'schedule')
    // The schedule editor opens its templates page: it shows no actions there.
    expect(registry.set('schedule', null)).toBeNull()
    // A template editor on that page.
    expect(registry.set('template', 'template')).toBe('template')
    // Back to the schedule form.
    registry.set('template', null)
    expect(registry.set('schedule', 'schedule')).toBe('schedule')
  })

  test('a child that registered before its parent still loses to a newer form only', () => {
    const registry = createActionsRegistry<string>()
    // Effects run child first: the inner form registers, then the outer one.
    registry.set('inner', 'inner')
    registry.set('outer', 'outer')
    expect(registry.active()).toBe('outer')
    registry.set('outer', null)
    expect(registry.active()).toBe('inner')
  })
})
