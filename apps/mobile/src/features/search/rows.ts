import { hitId, type SearchHit } from './hits'
import type { ListSearchState } from './list-search'

/** The rows the session list adds below its sessions for a search inside conversations. */
export type SearchListRow =
  | {
      rowType: 'hitsHeader'
      key: string
      /** A source is still answering the first results. */
      searching: boolean
      deviceOnly: ListSearchState['deviceOnly']
    }
  | { rowType: 'hit'; key: string; hit: SearchHit; title: string }
  | { rowType: 'hitsMore'; key: string; loading: boolean }

/** A row of the session list: a session, or a row of the In conversations section. */
export function isSearchRow<T extends object>(row: T | SearchListRow): row is SearchListRow {
  return 'rowType' in row
}

/**
 * The In conversations section: nothing while no source is answering and nothing matched, else
 * its header, the hits (already filtered) and "More results" while the daemon has more pages.
 */
export function searchListRows(
  search: Pick<ListSearchState, 'cacheLoading' | 'daemonLoading' | 'hasMore' | 'deviceOnly'>,
  hits: readonly SearchHit[],
  titleOf: (sessionId: string) => string,
): SearchListRow[] {
  const loading = search.cacheLoading || search.daemonLoading
  if (hits.length === 0 && !loading) return []
  const rows: SearchListRow[] = [
    {
      rowType: 'hitsHeader',
      key: 'search:header',
      // While "More results" loads, its own row shows it.
      searching: search.cacheLoading || (search.daemonLoading && !search.hasMore),
      deviceOnly: search.deviceOnly,
    },
  ]
  for (const hit of hits)
    rows.push({ rowType: 'hit', key: `search:${hitId(hit)}`, hit, title: titleOf(hit.sessionId) })
  if (search.hasMore) rows.push({ rowType: 'hitsMore', key: 'search:more', loading: search.daemonLoading })
  return rows
}
