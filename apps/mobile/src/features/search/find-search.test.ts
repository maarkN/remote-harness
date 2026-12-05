import { describe, expect, test } from 'vitest'
import { type FindState, findStatus, IDLE_FIND, startFind } from './find-search'
import type { SearchHit } from './hits'
import type { SearchPage } from './sources'

function hit(cursor: number): SearchHit {
  return {
    sessionId: 's',
    key: `k${cursor}`,
    cursor,
    index: 0,
    kind: 'user',
    timestamp: null,
    snippet: 'pool',
    cutStart: false,
    cutEnd: false,
    ranges: [{ start: 0, end: 4 }],
  }
}

function deferred<T>() {
  let resolve!: (value: T) => void
  let reject!: (error: unknown) => void
  const promise = new Promise<T>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

const tick = () => new Promise((r) => setTimeout(r, 0))

function run({
  query = 'pool',
  loaded = [] as SearchHit[],
  target = null as SearchHit | null,
  online = true,
} = {}) {
  const cache = deferred<SearchHit[]>()
  const pages: { cursor: string | undefined; reply: ReturnType<typeof deferred<SearchPage>> }[] = []
  const states: FindState[] = []
  const went: number[] = []
  const find = startFind(
    query,
    target,
    {
      loaded: () => loaded,
      cache: () => cache.promise,
      daemon: (_query, cursor) => {
        if (!online) return null
        const reply = deferred<SearchPage>()
        pages.push({ cursor, reply })
        return reply.promise
      },
    },
    (state) => states.push(state),
    (h) => went.push(h.cursor),
  )
  const last = () => states[states.length - 1]
  const at = () => {
    const state = last()
    return state ? `${state.position + 1}/${state.hits.length}${state.hasMore ? '+' : ''}` : ''
  }
  return { find, cache, pages, states, went, last, at }
}

describe('find in conversation', () => {
  test('a query without words is idle', () => {
    const r = run({ query: '?!' })
    expect(r.last()).toEqual(IDLE_FIND)
    expect(r.pages).toHaveLength(0)
  })

  test('goes to the newest loaded match at once; later sources keep the current match', async () => {
    const r = run({ loaded: [hit(90), hit(80)] })
    expect(r.went).toEqual([90])
    expect(r.at()).toBe('1/2')
    expect(r.last()?.searching).toBe(true)
    r.cache.resolve([hit(80), hit(40)])
    r.pages[0]?.reply.resolve({ hits: [hit(95), hit(90), hit(10)], nextCursor: null })
    await tick()
    // A newer match from the daemon goes above: the current one is now the second.
    expect(r.at()).toBe('2/5')
    expect(r.last()?.searching).toBe(false)
    expect(r.went).toEqual([90])
  })

  test('previous goes older, next goes newer, stopping at both ends', async () => {
    const r = run({ loaded: [hit(3), hit(2), hit(1)], online: false })
    r.cache.resolve([])
    await tick()
    r.find.older()
    r.find.older()
    expect(r.at()).toBe('3/3')
    r.find.older()
    expect(r.at()).toBe('3/3')
    r.find.newer()
    r.find.newer()
    r.find.newer()
    expect(r.at()).toBe('1/3')
    expect(r.went).toEqual([3, 2, 1, 2, 3])
  })

  test('past the oldest known match it asks the daemon for its next page, then moves', async () => {
    const r = run()
    r.cache.resolve([])
    r.pages[0]?.reply.resolve({ hits: [hit(9), hit(8)], nextCursor: 'more' })
    await tick()
    expect(r.at()).toBe('1/2+')
    r.find.older()
    r.find.older()
    expect(r.pages.map((p) => p.cursor)).toEqual([undefined, 'more'])
    expect(r.at()).toBe('2/2+')
    r.pages[1]?.reply.resolve({ hits: [hit(5)], nextCursor: null })
    await tick()
    expect(r.at()).toBe('3/3')
    expect(r.went).toEqual([9, 8, 5])
  })

  test('older while the first page is on its way moves when it arrives', async () => {
    const r = run({ loaded: [hit(9)] })
    r.find.older()
    expect(r.went).toEqual([9])
    r.pages[0]?.reply.resolve({ hits: [hit(9), hit(4)], nextCursor: null })
    r.cache.resolve([])
    await tick()
    expect(r.went).toEqual([9, 4])
  })

  test('a tapped list hit is the first match, even before any source answers', async () => {
    const target = hit(42)
    const r = run({ loaded: [hit(99)], target })
    expect(r.went).toEqual([42])
    expect(r.at()).toBe('2/2')
    r.cache.resolve([hit(42), hit(7)])
    await tick()
    expect(r.at()).toBe('2/3')
  })

  test('offline the daemon is not asked and a failed page ends the paging', async () => {
    const off = run({ online: false })
    off.cache.resolve([hit(1)])
    await tick()
    expect(off.at()).toBe('1/1')
    expect(off.last()?.searching).toBe(false)
    const failed = run()
    failed.cache.resolve([hit(1)])
    failed.pages[0]?.reply.reject(new Error('offline'))
    await tick()
    expect(failed.at()).toBe('1/1')
    expect(failed.last()?.searching).toBe(false)
  })

  test('nothing moves after cancel', async () => {
    const r = run()
    r.find.cancel()
    r.cache.resolve([hit(1)])
    await tick()
    expect(r.went).toEqual([])
  })
})

test('the bar says nothing, searching, no matches or where it is', () => {
  expect(findStatus('  ', IDLE_FIND)).toEqual({ kind: 'empty' })
  expect(findStatus('pool', { ...IDLE_FIND, searching: true })).toEqual({ kind: 'searching' })
  expect(findStatus('pool', IDLE_FIND)).toEqual({ kind: 'none' })
  expect(findStatus('pool', { hits: [hit(2), hit(1)], position: 1, searching: true, hasMore: true })).toEqual(
    {
      kind: 'at',
      current: 2,
      total: 2,
      more: true,
    },
  )
})
