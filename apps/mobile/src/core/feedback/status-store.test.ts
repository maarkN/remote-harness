import { beforeEach, describe, expect, test, vi } from 'vitest'
import { dismissStatus, showFailure, showStatus, useStatusStore } from './status-store'

beforeEach(() => useStatusStore.setState({ current: null }))

describe('status store', () => {
  test('shows a status with its tone and action', () => {
    const onPress = vi.fn()
    showStatus({ message: 'Pushed', tone: 'success', action: { label: 'Open', onPress } })
    const current = useStatusStore.getState().current
    expect(current).toMatchObject({ message: 'Pushed', tone: 'success', action: { label: 'Open' } })
    current?.action?.onPress()
    expect(onPress).toHaveBeenCalledOnce()
  })

  test('defaults to a neutral tone without an action', () => {
    showStatus({ message: 'Copied' })
    expect(useStatusStore.getState().current).toMatchObject({ message: 'Copied', tone: 'info' })
    expect(useStatusStore.getState().current).not.toHaveProperty('action')
    expect(useStatusStore.getState().current).not.toHaveProperty('detail')
  })

  test('a failure carries its reason as the detail', () => {
    showFailure("Couldn't mute", 'The computer is offline.')
    expect(useStatusStore.getState().current).toMatchObject({
      message: "Couldn't mute",
      detail: 'The computer is offline.',
      tone: 'error',
    })
  })

  test('a newer status replaces the one shown, with a fresh id even for the same text', () => {
    const first = showStatus({ message: 'Copied' })
    const second = showStatus({ message: 'Copied' })
    expect(second).not.toBe(first)
    expect(useStatusStore.getState().current?.id).toBe(second)
  })

  test('dismissing a stale id leaves the newer status', () => {
    const first = showFailure('Failed')
    const second = showStatus({ message: 'Pushed', tone: 'success' })
    dismissStatus(first)
    expect(useStatusStore.getState().current?.id).toBe(second)
    dismissStatus(second)
    expect(useStatusStore.getState().current).toBeNull()
  })

  test('dismissing without an id hides whatever is shown', () => {
    showStatus({ message: 'Copied' })
    dismissStatus()
    expect(useStatusStore.getState().current).toBeNull()
  })
})
