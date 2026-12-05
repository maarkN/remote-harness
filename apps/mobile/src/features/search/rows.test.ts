import { describe, expect, test } from 'vitest'
import type { SearchHit } from './hits'
import { isSearchRow, searchListRows } from './rows'

const hit: SearchHit = {
  sessionId: 's1',
  key: 'k1',
  cursor: 1,
  index: 0,
  kind: 'user',
  timestamp: null,
  snippet: 'pool',
  cutStart: false,
  cutEnd: false,
  ranges: [{ start: 0, end: 4 }],
}
const done = { cacheLoading: false, daemonLoading: false, hasMore: false, deviceOnly: null }
const title = (id: string) => `title of ${id}`

describe('session list search rows', () => {
  test('no section when nothing matched and nobody is answering', () => {
    expect(searchListRows(done, [], title)).toEqual([])
  })

  test('the header shows while the first results are on their way', () => {
    expect(searchListRows({ ...done, cacheLoading: true }, [], title)).toEqual([
      { rowType: 'hitsHeader', key: 'search:header', searching: true, deviceOnly: null },
    ])
  })

  test('header, hits with their session title, and More results while the daemon has pages', () => {
    const rows = searchListRows(
      { ...done, hasMore: true, daemonLoading: true, deviceOnly: null },
      [hit],
      title,
    )
    expect(rows.map((row) => row.rowType)).toEqual(['hitsHeader', 'hit', 'hitsMore'])
    expect(rows[0]).toMatchObject({ searching: false })
    expect(rows[1]).toMatchObject({ title: 'title of s1', hit })
    expect(rows[2]).toMatchObject({ loading: true })
  })

  test('device-only results say so in the header', () => {
    expect(searchListRows({ ...done, deviceOnly: 'offline' }, [hit], title)[0]).toMatchObject({
      deviceOnly: 'offline',
    })
  })

  test('tells search rows from sessions', () => {
    expect(isSearchRow({ id: 's1' })).toBe(false)
    expect(isSearchRow(searchListRows(done, [hit], title)[0] ?? { id: 'x' })).toBe(true)
  })
})
