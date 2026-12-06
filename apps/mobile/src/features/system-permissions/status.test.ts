import { describe, expect, test } from 'vitest'
import { localNetworkStatus, mapExpoPermission } from './status.ts'

describe('mapExpoPermission', () => {
  test('granted is allowed', () => {
    expect(mapExpoPermission({ status: 'granted' })).toBe('allowed')
  })

  test('denied is denied', () => {
    expect(mapExpoPermission({ status: 'denied' })).toBe('denied')
  })

  test('undetermined is not_asked', () => {
    expect(mapExpoPermission({ status: 'undetermined' })).toBe('not_asked')
  })
})

describe('localNetworkStatus', () => {
  test('hidden on Android', () => {
    expect(localNetworkStatus('android', true)).toBeNull()
    expect(localNetworkStatus('android', false)).toBeNull()
  })

  test('allowed on iOS while connected', () => {
    expect(localNetworkStatus('ios', true)).toBe('allowed')
  })

  test('not asked on iOS while not connected', () => {
    expect(localNetworkStatus('ios', false)).toBe('not_asked')
  })
})
