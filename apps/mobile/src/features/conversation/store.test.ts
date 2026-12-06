import type { ServerMessage, TranscriptEntry } from '@remote-harness/protocol'
import { beforeEach, describe, expect, test } from 'vitest'
import type { DaemonClient } from '@/core/connection/daemon-client'
import { HistoryDb } from '@/core/storage/history/history-db'
import { nodeDatabase } from '@/core/storage/history/node-sqlite.testing'
import { migrate } from '@/core/storage/history/schema'
import {
  loadOlder,
  loadUntil,
  selectStream,
  setTranscriptHistory,
  streamReady,
  subscribeTranscript,
  useTranscriptStore,
} from './store'

function entry(cursor: number): TranscriptEntry {
  return {
    kind: 'user',
    text: `m${cursor}`,
    images: [],
    cursor,
    index: 0,
    uuid: `u${cursor}`,
    key: `u${cursor}:0`,
    timestamp: null,
    isSidechain: false,
  }
}

function fakeClient() {
  const handlers: Record<string, ((m: ServerMessage) => void)[]> = {}
  const ready: (() => void)[] = []
  const requests: Record<string, unknown>[] = []
  let replies: ServerMessage[] = []
  const client = {
    status: 'open',
    on: (type: string, h: (m: ServerMessage) => void) => {
      handlers[type] = [...(handlers[type] ?? []), h]
      return () => undefined
    },
    onReady: (h: () => void) => {
      ready.push(h)
      return () => undefined
    },
    request: async (m: Record<string, unknown>) => {
      requests.push(m)
      const reply = replies.shift()
      if (!reply) throw new Error('no reply')
      return reply
    },
    send: (m: Record<string, unknown>) => requests.push(m),
  }
  return {
    client: client as unknown as DaemonClient,
    requests,
    reply: (...m: ServerMessage[]) => {
      replies = [...replies, ...m]
    },
    emit: (m: ServerMessage) => {
      for (const h of handlers[m.type] ?? []) h(m)
    },
    reconnect: () => {
      for (const h of ready) h()
    },
  }
}

const tick = () => new Promise((r) => setTimeout(r, 0))
/** Live entries are applied once per frame (a 16 ms timer without frame callbacks). */
const frame = () => new Promise((r) => setTimeout(r, 20))
const page = (entries: TranscriptEntry[], hasMore: boolean): ServerMessage => ({
  type: 'transcript.page',
  sessionId: 's',
  entries,
  hasMore,
  lineCount: 100,
})

beforeEach(() => {
  useTranscriptStore.setState({ streams: {}, recent: [], open: {} })
  setTranscriptHistory(async () => null)
})

describe('transcript store', () => {
  test('subscribes, streams live entries and resumes from the last cursor', async () => {
    const f = fakeClient()
    f.reply(page([entry(50), entry(51)], true))
    const off = subscribeTranscript(f.client, 's')
    await tick()
    expect(f.requests[0]).toEqual({ type: 'session.subscribe', sessionId: 's', agentId: undefined })
    f.emit({ type: 'transcript.entries', sessionId: 's', entries: [entry(52)] })
    f.emit({ type: 'transcript.entries', sessionId: 's', entries: [entry(52)] })
    f.emit({ type: 'transcript.entries', sessionId: 'other', entries: [entry(9)] })
    let state = selectStream('s')(useTranscriptStore.getState())
    expect(state.entries.map((e) => e.cursor)).toEqual([50, 51])
    await frame()
    state = selectStream('s')(useTranscriptStore.getState())
    expect(state.entries.map((e) => e.cursor)).toEqual([50, 51, 52])

    f.reply(page([entry(53)], false))
    f.reconnect()
    await tick()
    expect(f.requests[1]).toMatchObject({ type: 'session.subscribe', sinceCursor: 52 })
    state = selectStream('s')(useTranscriptStore.getState())
    expect(state.entries.map((e) => e.cursor)).toEqual([50, 51, 52, 53])
    expect(state.hasMore).toBe(true)
    off()
    expect(f.requests.at(-1)).toMatchObject({ type: 'session.unsubscribe' })
  })

  test('an empty first page marks the stream loaded; the first entry fills it (#554)', async () => {
    const f = fakeClient()
    f.reply(page([], false))
    const off = subscribeTranscript(f.client, 's')
    expect(selectStream('s')(useTranscriptStore.getState()).loaded).toBe(false)
    await tick()
    let state = selectStream('s')(useTranscriptStore.getState())
    expect(state.loaded).toBe(true)
    expect(state.entries).toEqual([])
    f.emit({ type: 'transcript.entries', sessionId: 's', entries: [entry(1)] })
    await frame()
    state = selectStream('s')(useTranscriptStore.getState())
    expect(state.entries.map((e) => e.cursor)).toEqual([1])
    expect(state.loaded).toBe(true)
    off()
  })

  test('a failed subscription keeps the error and is not loaded', async () => {
    const f = fakeClient()
    const off = subscribeTranscript(f.client, 's')
    await tick()
    const state = selectStream('s')(useTranscriptStore.getState())
    expect(state.error).toBeInstanceOf(Error)
    expect(state.loaded).toBe(false)
    off()
  })

  test('loads older pages before the oldest entry', async () => {
    const f = fakeClient()
    f.reply(page([entry(50)], true), page([entry(10), entry(20)], false))
    subscribeTranscript(f.client, 's')
    await tick()
    await loadOlder(f.client, 's')
    expect(f.requests[1]).toMatchObject({ type: 'session.history', before: 50, limit: 50 })
    const state = selectStream('s')(useTranscriptStore.getState())
    expect(state.entries.map((e) => e.cursor)).toEqual([10, 20, 50])
    expect(state.hasMore).toBe(false)
  })

  test('a second load while one runs waits for it instead of asking again', async () => {
    const f = fakeClient()
    f.reply(page([entry(50)], true), page([entry(40)], true))
    subscribeTranscript(f.client, 's')
    await tick()
    await Promise.all([loadOlder(f.client, 's'), loadOlder(f.client, 's')])
    expect(f.requests.filter((r) => r.type === 'session.history')).toHaveLength(1)
    expect(selectStream('s')(useTranscriptStore.getState()).loadingOlder).toBe(false)
  })

  test('loads pages of 200 until an older entry is in the conversation', async () => {
    const f = fakeClient()
    f.reply(page([entry(900)], true), page([entry(600)], true), page([entry(300)], true))
    subscribeTranscript(f.client, 's')
    await tick()
    expect(await loadUntil(f.client, 's', 450)).toBe(true)
    const history = f.requests.filter((r) => r.type === 'session.history')
    expect(history).toEqual([
      expect.objectContaining({ before: 900, limit: 200 }),
      expect.objectContaining({ before: 600, limit: 200 }),
    ])
    expect(selectStream('s')(useTranscriptStore.getState()).entries.map((e) => e.cursor)).toEqual([
      300, 600, 900,
    ])
    // Already loaded: nothing to ask.
    expect(await loadUntil(f.client, 's', 700)).toBe(true)
    expect(f.requests.filter((r) => r.type === 'session.history')).toHaveLength(2)
  })

  test('a jump asked before the first page waits for it', async () => {
    const f = fakeClient()
    const reached = loadUntil(f.client, 's', 450)
    await tick()
    expect(f.requests).toEqual([])
    f.reply(page([entry(900)], true), page([entry(300)], true))
    subscribeTranscript(f.client, 's')
    expect(await reached).toBe(true)
    expect(f.requests.filter((r) => r.type === 'session.history')).toEqual([
      expect.objectContaining({ before: 900, limit: 200 }),
    ])
  })

  test('stops when the transcript starts after the entry or a load fails', async () => {
    const f = fakeClient()
    f.reply(page([entry(90)], true), page([entry(80)], false))
    subscribeTranscript(f.client, 's')
    await tick()
    expect(await loadUntil(f.client, 's', 10)).toBe(false)
    const g = fakeClient()
    g.reply({ type: 'transcript.page', sessionId: 't', entries: [entry(90)], hasMore: true, lineCount: 100 })
    subscribeTranscript(g.client, 't')
    await tick()
    // No reply queued for the next page: the request fails.
    expect(await loadUntil(g.client, 't', 10)).toBe(false)
    // A conversation whose first page never comes: nothing to load from.
    expect(await streamReady('missing', 10)).toBe(false)
  })

  test('a closed conversation keeps its last 500 entries and says there is more', async () => {
    const f = fakeClient()
    f.reply(
      page(
        Array.from({ length: 520 }, (_, i) => entry(i)),
        false,
      ),
    )
    const off = subscribeTranscript(f.client, 's')
    await tick()
    expect(selectStream('s')(useTranscriptStore.getState()).entries).toHaveLength(520)
    off()
    const state = selectStream('s')(useTranscriptStore.getState())
    expect(state.entries).toHaveLength(500)
    expect(state.entries[0]?.cursor).toBe(20)
    expect(state.timeline.items).toHaveLength(500)
    expect(state.hasMore).toBe(true)
  })

  test('only the 3 most recent closed conversations stay in memory', async () => {
    const f = fakeClient()
    for (const id of ['a', 'b', 'c', 'd']) {
      f.reply(page([entry(1)], false))
      const off = subscribeTranscript(f.client, id)
      await tick()
      off()
    }
    expect(Object.keys(useTranscriptStore.getState().streams).sort()).toEqual(['b', 'c', 'd'])
  })

  test('unsubscribes from the daemon only when the last subscriber leaves', async () => {
    const f = fakeClient()
    f.reply(page([entry(1)], false), page([entry(1)], false))
    const screen = subscribeTranscript(f.client, 's')
    const runner = subscribeTranscript(f.client, 's')
    await tick()
    screen()
    expect(f.requests.filter((m) => m.type === 'session.unsubscribe')).toHaveLength(0)
    runner()
    expect(f.requests.filter((m) => m.type === 'session.unsubscribe')).toEqual([
      { type: 'session.unsubscribe', sessionId: 's', agentId: undefined },
    ])
  })

  test('an open conversation is never dropped', async () => {
    const f = fakeClient()
    f.reply(page([entry(1)], false))
    const keep = subscribeTranscript(f.client, 'open')
    await tick()
    for (const id of ['a', 'b', 'c', 'd']) {
      f.reply(page([entry(1)], false))
      const off = subscribeTranscript(f.client, id)
      await tick()
      off()
    }
    expect(Object.keys(useTranscriptStore.getState().streams)).toContain('open')
    keep()
  })

  test('a resume with a gap replaces what was loaded', async () => {
    const f = fakeClient()
    f.reply(page([entry(1), entry(2)], false))
    const off = subscribeTranscript(f.client, 's')
    await tick()
    f.reply(page([entry(5000), entry(5001)], true))
    f.reconnect()
    await tick()
    const state = selectStream('s')(useTranscriptStore.getState())
    expect(state.entries.map((e) => e.cursor)).toEqual([5000, 5001])
    expect(state.hasMore).toBe(true)
    off()
  })
})

describe('history cache', () => {
  async function cached() {
    const sql = nodeDatabase()
    await migrate(sql)
    const db = new HistoryDb(sql)
    setTranscriptHistory(async () => ({ db, computer: 'daemon-a' }))
    return db
  }
  const cursors = () => useTranscriptStore.getState().streams.s?.entries.map((e) => e.cursor)
  const settle = async () => {
    for (let i = 0; i < 5; i++) await tick()
  }

  test('writes what arrives, then renders it before the daemon answers and resumes from its cursor', async () => {
    const db = await cached()
    const first = fakeClient()
    first.reply(page([entry(10), entry(11)], true))
    const off = subscribeTranscript(first.client, 's')
    await settle()
    first.emit({ type: 'transcript.entries', sessionId: 's', entries: [entry(12)] })
    await frame()
    await settle()
    off()
    expect((await db.latest('daemon-a', 's'))?.lastCursor).toBe(12)

    // Memory gone (another computer, or evicted): the cached copy comes back first.
    useTranscriptStore.setState({ streams: {}, recent: [], open: {} })
    const second = fakeClient()
    let answer: (m: ServerMessage) => void = () => undefined
    second.client.request = (async (m: Record<string, unknown>) => {
      second.requests.push(m)
      return new Promise<ServerMessage>((resolve) => {
        answer = resolve
      })
    }) as unknown as DaemonClient['request']
    subscribeTranscript(second.client, 's')
    await settle()
    expect(cursors()).toEqual([10, 11, 12])
    expect(second.requests[0]).toMatchObject({ type: 'session.subscribe', sinceCursor: 12 })
    answer(page([entry(13)], false))
    await settle()
    expect(cursors()).toEqual([10, 11, 12, 13])
    expect((await db.latest('daemon-a', 's'))?.entries.map((e) => e.cursor)).toEqual([10, 11, 12, 13])
  })

  test('older entries come from the cache before the daemon', async () => {
    const db = await cached()
    await db.apply('daemon-a', 's', {
      kind: 'initial',
      entries: Array.from({ length: 300 }, (_, i) => entry(i)),
      hasMore: false,
    })
    const f = fakeClient()
    f.reply(page([], false))
    subscribeTranscript(f.client, 's')
    await settle()
    expect(cursors()?.[0]).toBe(100)
    await loadOlder(f.client, 's')
    expect(cursors()?.[0]).toBe(50)
    // Only the subscription went to the daemon.
    expect(f.requests.filter((r) => r.type === 'session.history')).toEqual([])
  })
})
