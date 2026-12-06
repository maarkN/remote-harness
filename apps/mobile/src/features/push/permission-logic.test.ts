import { describe, expect, test } from 'vitest'
import { notificationStepDue, pushPermissionOf } from './permission-logic'

describe('pushPermissionOf', () => {
  test('granted', () => {
    expect(pushPermissionOf({ status: 'granted', granted: true })).toBe('granted')
  })

  test('never asked', () => {
    expect(pushPermissionOf({ status: 'undetermined', granted: false })).toBe('notAsked')
  })

  test('denied', () => {
    expect(pushPermissionOf({ status: 'denied', granted: false })).toBe('denied')
  })
})

describe('notificationStepDue', () => {
  const due = { enabled: true, firebase: true, demo: false, permission: 'notAsked' } as const

  test('due only for a phone never asked, with push on and a build that has it', () => {
    expect(notificationStepDue(due)).toBe(true)
    expect(notificationStepDue({ ...due, enabled: false })).toBe(false)
    expect(notificationStepDue({ ...due, firebase: false })).toBe(false)
    expect(notificationStepDue({ ...due, demo: true })).toBe(false)
  })

  test('not once the system knows the answer, nor before it was read', () => {
    expect(notificationStepDue({ ...due, permission: 'granted' })).toBe(false)
    expect(notificationStepDue({ ...due, permission: 'denied' })).toBe(false)
    expect(notificationStepDue({ ...due, permission: 'unknown' })).toBe(false)
  })
})
