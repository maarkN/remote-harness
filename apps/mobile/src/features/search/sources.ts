import { MAX_TRANSCRIPT_SEARCH_QUERY, queryTerms } from '@remote-harness/protocol'
import type { DaemonClient } from '@/core/connection/daemon-client'
import type { HistoryTarget } from '@/features/history/active'
import { entryHit, type SearchHit } from './hits'

/** A page of the daemon's `transcript.search`. */
export type SearchPage = { hits: SearchHit[]; nextCursor: string | null }

/** Hits the list asks the daemon for per page (the daemon allows up to 50). */
export const LIST_PAGE = 20
/** Hits a find in one conversation asks per page. */
export const FIND_PAGE = 50
/** Cache rows read per search. */
export const CACHE_LIMIT = 50

/**
 * The history cache's hits for `query`: of every main conversation, or of one session's (`stream`),
 * with the snippet and highlights the daemon would send. Empty without a cache.
 */
export async function cacheHits(
  target: HistoryTarget | null,
  query: string,
  { stream, limit = CACHE_LIMIT }: { stream?: string; limit?: number } = {},
): Promise<SearchHit[]> {
  if (!target) return []
  const terms = queryTerms(query)
  if (terms.length === 0) return []
  const rows = await target.db.search(
    target.computer,
    query,
    stream === undefined ? { limit } : { stream, limit },
  )
  return rows.map((row) => entryHit(row.stream, row.entry, row.text, terms))
}

/** One page of the daemon's search, over every session or one (`sessionId`). */
export async function daemonPage(
  client: DaemonClient,
  query: string,
  { sessionId, cursor, limit }: { sessionId?: string; cursor?: string; limit: number },
): Promise<SearchPage> {
  const reply = await client.request({
    type: 'transcript.search',
    query: query.slice(0, MAX_TRANSCRIPT_SEARCH_QUERY),
    limit,
    ...(sessionId === undefined ? {} : { sessionId }),
    ...(cursor === undefined ? {} : { cursor }),
  })
  if (reply.type !== 'transcript.searchResult') return { hits: [], nextCursor: null }
  return { hits: reply.hits, nextCursor: reply.nextCursor }
}
