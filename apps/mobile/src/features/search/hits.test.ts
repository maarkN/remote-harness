import { queryTerms, type Session, type TranscriptEntry } from '@remote-harness/protocol'
import { describe, expect, test } from 'vitest'
import { NO_FILTER } from '../sessions/filter'
import {
  entriesHits,
  entryHit,
  hasSearchWords,
  hitId,
  mergeFindHits,
  mergeHits,
  orderHits,
  type SearchHit,
  snippetRuns,
  visibleHits,
} from './hits'

function session(id: string, state: Session['state'], updatedAt: string, profileId = 'work'): Session {
  return {
    id,
    profileId,
    state,
    updatedAt,
    cwd: '/w',
    title: id,
    permissionMode: null,
    approvalPolicy: null,
    permissionProfile: null,
    controllable: true,
    paneId: null,
    subagents: [],
    backgroundTasks: 0,
    lastActivity: null,
    checkout: null,
    status: null,
  }
}

function reply(cursor: number, text: string, index = 0): TranscriptEntry {
  return {
    key: `k${cursor}:${index}`,
    cursor,
    index,
    uuid: `u${cursor}`,
    timestamp: '2026-12-01T10:00:00.000Z',
    isSidechain: false,
    kind: 'assistant_text',
    text,
  }
}

function hit(sessionId: string, cursor: number, index = 0): SearchHit {
  return {
    sessionId,
    key: `k${cursor}:${index}`,
    cursor,
    index,
    kind: 'assistant_text',
    timestamp: null,
    snippet: 'pool',
    cutStart: false,
    cutEnd: false,
    ranges: [{ start: 0, end: 4 }],
  }
}

const ids = (hits: readonly SearchHit[]) => hits.map((h) => `${h.sessionId}/${h.cursor}.${h.index}`)

describe('building hits', () => {
  test('a query needs a word', () => {
    expect(hasSearchWords('  pool ')).toBe(true)
    expect(hasSearchWords(' ... !? ')).toBe(false)
  })

  test('an entry hit carries the entry and the highlighted snippet the daemon would send', () => {
    const text = 'Raise the connection pool to 20'
    expect(entryHit('s1', reply(4, text), text, queryTerms('POOL'))).toEqual({
      sessionId: 's1',
      key: 'k4:0',
      cursor: 4,
      index: 0,
      kind: 'assistant_text',
      timestamp: '2026-12-01T10:00:00.000Z',
      snippet: 'Raise the connection pool to 20',
      cutStart: false,
      cutEnd: false,
      ranges: [{ start: 21, end: 25 }],
    })
  })

  test('a cache row the matcher does not confirm keeps the start of its text, without highlights', () => {
    const text = 'x'.repeat(300)
    expect(entryHit('s1', reply(1, text), text, ['pool'])).toMatchObject({
      snippet: 'x'.repeat(160),
      ranges: [],
      cutStart: false,
      cutEnd: true,
    })
  })

  test('loaded entries are searched whole word, every word required, newest first', () => {
    const entries = [reply(1, 'the pool'), reply(2, 'pools'), reply(3, 'Pool warm'), reply(3, 'warm', 1)]
    expect(ids(entriesHits('s', entries, 'pool'))).toEqual(['s/3.0', 's/1.0'])
    expect(ids(entriesHits('s', entries, 'pool warm'))).toEqual(['s/3.0'])
    expect(entriesHits('s', entries, '...')).toEqual([])
  })
})

describe('merging', () => {
  test('cache hits stay first, the daemon only adds what is not listed, across pages', () => {
    const cache = [hit('a', 5), hit('b', 2)]
    const page1 = [hit('a', 7), hit('a', 5), hit('b', 9)]
    const page2 = [hit('b', 9), hit('b', 2), hit('c', 1)]
    expect(ids(mergeHits(cache, page1, page2))).toEqual(['a/5.0', 'b/2.0', 'a/7.0', 'b/9.0', 'c/1.0'])
    expect(hitId(hit('a', 5))).not.toBe(hitId(hit('b', 5)))
  })

  test('find merges every source of one conversation once, newest first', () => {
    expect(
      ids(mergeFindHits([hit('s', 3), hit('s', 9)], [hit('s', 9), hit('s', 3, 1)], [hit('s', 1)])),
    ).toEqual(['s/9.0', 's/3.1', 's/3.0', 's/1.0'])
  })
})

describe('ordering and filtering', () => {
  const sessions = {
    old: session('old', 'ended', '2026-12-01T08:00:00Z'),
    new: session('new', 'running', '2026-12-01T09:00:00Z', 'home'),
  }

  test('cache hits follow the session order, newest entry first; unknown sessions go last', () => {
    const hits = [hit('old', 9), hit('gone', 1), hit('new', 1), hit('new', 4), hit('old', 2)]
    expect(ids(orderHits(hits, sessions))).toEqual(['new/4.0', 'new/1.0', 'old/9.0', 'old/2.0', 'gone/1.0'])
  })

  test('hits of unlisted sessions are dropped and the profile and state filters apply', () => {
    const hits = [hit('old', 1), hit('new', 1), hit('gone', 1)]
    expect(ids(visibleHits(hits, sessions, { ...NO_FILTER, query: 'title words do not matter' }))).toEqual([
      'old/1.0',
      'new/1.0',
    ])
    expect(ids(visibleHits(hits, sessions, { ...NO_FILTER, state: 'ended' }))).toEqual(['old/1.0'])
    expect(ids(visibleHits(hits, sessions, { ...NO_FILTER, profileId: 'home' }))).toEqual(['new/1.0'])
  })
})

describe('snippet runs', () => {
  test('matched words become runs, with an ellipsis where the snippet is cut', () => {
    expect(
      snippetRuns({
        snippet: 'the pool and the pool',
        ranges: [
          { start: 17, end: 21 },
          { start: 4, end: 8 },
        ],
        cutStart: true,
        cutEnd: true,
      }),
    ).toEqual([
      { text: '…the ', match: false },
      { text: 'pool', match: true },
      { text: ' and the ', match: false },
      { text: 'pool', match: true },
      { text: '…', match: false },
    ])
  })

  test('ranges past the snippet or overlapping are clipped', () => {
    expect(
      snippetRuns({
        snippet: 'pool',
        ranges: [
          { start: 0, end: 4 },
          { start: 2, end: 9 },
        ],
        cutStart: false,
        cutEnd: false,
      }),
    ).toEqual([{ text: 'pool', match: true }])
    expect(snippetRuns({ snippet: 'plain', ranges: [], cutStart: false, cutEnd: false })).toEqual([
      { text: 'plain', match: false },
    ])
  })
})
