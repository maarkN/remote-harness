import { describe, expect, test } from 'vitest'
import type { SearchHit } from './hits'
import { IDLE_LIST_SEARCH, type ListSearchState, startListSearch } from './list-search'
import type { SearchPage } from './sources'

function hit(sessionId: string, cursor: number): SearchHit {
  return {
    sessionId,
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
const ids = (state: ListSearchState | undefined) => state?.hits.map((h) => `${h.sessionId}/${h.cursor}`)

function run(query: string, { online = true }: { online?: boolean } = {}) {
  const cache = deferred<SearchHit[]>()
  const pages: { cursor: string | undefined; reply: ReturnType<typeof deferred<SearchPage>> }[] = []
  const states: ListSearchState[] = []
  const search = startListSearch(
    query,
    {
      cache: () => cache.promise,
      daemon: (_query, cursor) => {
        if (!online) return null
        const reply = deferred<SearchPage>()
        pages.push({ cursor, reply })
        return reply.promise
      },
    },
    (state) => states.push(state),
  )
  return { search, cache, pages, states, last: () => states[states.length - 1] }
}

describe('list search', () => {
  test('a query without words is idle and asks nobody', () => {
    const r = run(' ... ')
    expect(r.last()).toEqual(IDLE_LIST_SEARCH)
    expect(r.pages).toHaveLength(0)
  })

  test('the cache answers first; the daemon adds what it did not list, page after page', async () => {
    const r = run('pool')
    expect(r.last()).toMatchObject({ cacheLoading: true, daemonLoading: true, hits: [] })
    // The daemon is faster here: its hits wait for the cache's.
    r.pages[0]?.reply.resolve({ hits: [hit('a', 9), hit('a', 5)], nextCursor: 'next' })
    await tick()
    expect(ids(r.last())).toEqual([])
    r.cache.resolve([hit('a', 5), hit('b', 2)])
    await tick()
    expect(r.last()).toMatchObject({
      cacheLoading: false,
      daemonLoading: false,
      hasMore: true,
      deviceOnly: null,
    })
    expect(ids(r.last())).toEqual(['a/5', 'b/2', 'a/9'])
    r.search.more()
    r.search.more()
    expect(r.pages.map((p) => p.cursor)).toEqual([undefined, 'next'])
    r.pages[1]?.reply.resolve({ hits: [hit('b', 2), hit('c', 1)], nextCursor: null })
    await tick()
    expect(ids(r.last())).toEqual(['a/5', 'b/2', 'a/9', 'c/1'])
    expect(r.last()?.hasMore).toBe(false)
    r.search.more()
    expect(r.pages).toHaveLength(2)
  })

  test('offline, only the cache answers and the state says so', async () => {
    const r = run('pool', { online: false })
    r.cache.resolve([hit('a', 1)])
    await tick()
    expect(r.last()).toMatchObject({ deviceOnly: 'offline', daemonLoading: false, hasMore: false })
    expect(ids(r.last())).toEqual(['a/1'])
  })

  test('a failed daemon search keeps the cache hits', async () => {
    const r = run('pool')
    r.cache.resolve([hit('a', 1)])
    r.pages[0]?.reply.reject(new Error('unknown message'))
    await tick()
    expect(r.last()).toMatchObject({ deviceOnly: 'failed', daemonLoading: false })
    expect(ids(r.last())).toEqual(['a/1'])
  })

  test('answers after cancel are dropped', async () => {
    const r = run('pool')
    const before = r.states.length
    r.search.cancel()
    r.cache.resolve([hit('a', 1)])
    r.pages[0]?.reply.resolve({ hits: [hit('b', 1)], nextCursor: null })
    await tick()
    expect(r.states).toHaveLength(before)
  })
})
