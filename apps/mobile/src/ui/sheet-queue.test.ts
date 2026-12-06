import { describe, expect, test } from 'vitest'
import { createSheetQueue } from './sheet-queue'

function setup() {
  const queue = createSheetQueue()
  const shown: string[] = []
  const request = (id: string) => queue.request(id, () => shown.push(id))
  return { queue, shown, request }
}

describe('sheet queue', () => {
  test('presents at once when no sheet is up', () => {
    const { queue, shown, request } = setup()
    request('a')
    expect(shown).toEqual(['a'])
    expect(queue.active()).toBe('a')
  })

  test('a second sheet waits until the first one is gone', () => {
    const { queue, shown, request } = setup()
    request('a')
    request('b')
    expect(shown).toEqual(['a'])
    queue.release('a')
    expect(shown).toEqual(['a', 'b'])
    expect(queue.active()).toBe('b')
  })

  test('the slot is free again after the last sheet goes', () => {
    const { queue, request } = setup()
    request('a')
    queue.release('a')
    expect(queue.active()).toBeNull()
  })

  test('a sheet hidden before its turn never shows', () => {
    const { queue, shown, request } = setup()
    request('a')
    request('b')
    queue.withdraw('b')
    queue.release('a')
    expect(shown).toEqual(['a'])
    expect(queue.active()).toBeNull()
  })

  test('asking twice while waiting queues it once', () => {
    const { queue, shown, request } = setup()
    request('a')
    request('b')
    request('b')
    queue.release('a')
    queue.release('b')
    expect(shown).toEqual(['a', 'b'])
    expect(queue.active()).toBeNull()
  })

  test('reopened while closing, it presents again after its dismissal, before others', () => {
    const { queue, shown, request } = setup()
    request('a')
    request('b')
    request('a')
    queue.release('a')
    expect(shown).toEqual(['a', 'a'])
    queue.release('a')
    expect(shown).toEqual(['a', 'a', 'b'])
  })

  test('a late release of a sheet that no longer holds the slot changes nothing', () => {
    const { queue, shown, request } = setup()
    request('a')
    queue.release('a')
    request('b')
    queue.release('a')
    expect(queue.active()).toBe('b')
    expect(shown).toEqual(['a', 'b'])
  })

  test('waiting sheets present in the order they asked', () => {
    const { queue, shown, request } = setup()
    request('a')
    request('b')
    request('c')
    queue.release('a')
    queue.release('b')
    expect(shown).toEqual(['a', 'b', 'c'])
  })
})
