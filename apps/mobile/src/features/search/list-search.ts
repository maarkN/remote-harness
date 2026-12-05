import { hasSearchWords, mergeHits, type SearchHit } from './hits'
import type { SearchPage } from './sources'

/** What the session list shows of a search inside conversations. */
export type ListSearchState = {
  /** The cache's hits first, then the daemon's not listed yet. */
  hits: SearchHit[]
  /** The cache has not answered yet. */
  cacheLoading: boolean
  /** A page of the daemon's search is on its way. */
  daemonLoading: boolean
  /** The daemon has more pages ("More results"). */
  hasMore: boolean
  /** Only the device answered: the computer is unreachable, or its search failed. */
  deviceOnly: 'offline' | 'failed' | null
}

export const IDLE_LIST_SEARCH: ListSearchState = {
  hits: [],
  cacheLoading: false,
  daemonLoading: false,
  hasMore: false,
  deviceOnly: null,
}

export type ListSearchSources = {
  /** The history cache's hits, already in the daemon's order. */
  cache(query: string): Promise<SearchHit[]>
  /** A page of the daemon's search; null when the computer cannot be reached. */
  daemon(query: string, cursor: string | undefined): Promise<SearchPage> | null
}

export type ListSearch = {
  /** Loads the daemon's next page (once at a time). */
  more(): void
  /** Answers arriving later are dropped. */
  cancel(): void
}

/**
 * One search of the session list: the cache answers first, then the daemon's pages merge in below
 * without duplicates. Every change of the state goes to `onChange`.
 */
export function startListSearch(
  query: string,
  sources: ListSearchSources,
  onChange: (state: ListSearchState) => void,
): ListSearch {
  if (!hasSearchWords(query)) {
    onChange(IDLE_LIST_SEARCH)
    return { more: () => undefined, cancel: () => undefined }
  }
  let cancelled = false
  let cached: SearchHit[] = []
  let remote: SearchHit[] = []
  let nextCursor: string | null = null
  let state: ListSearchState = { ...IDLE_LIST_SEARCH, cacheLoading: true }
  const set = (patch: Partial<ListSearchState>) => {
    if (cancelled) return
    const next = { ...state, ...patch }
    // The daemon's hits wait for the cache's, so the cache's are listed first and rows never move.
    state = { ...next, hits: next.cacheLoading ? [] : mergeHits(cached, remote) }
    onChange(state)
  }

  const page = (cursor: string | undefined) => {
    const request = sources.daemon(query, cursor)
    if (!request) {
      set({ daemonLoading: false, hasMore: false, deviceOnly: 'offline' })
      return
    }
    set({ daemonLoading: true })
    request.then(
      (result) => {
        remote = [...remote, ...result.hits]
        nextCursor = result.nextCursor
        set({ daemonLoading: false, hasMore: nextCursor !== null, deviceOnly: null })
      },
      () => set({ daemonLoading: false, hasMore: false, deviceOnly: 'failed' }),
    )
  }

  set({})
  sources.cache(query).then(
    (hits) => {
      cached = hits
      set({ cacheLoading: false })
    },
    () => set({ cacheLoading: false }),
  )
  page(undefined)

  return {
    more: () => {
      if (cancelled || state.daemonLoading || nextCursor === null) return
      page(nextCursor)
    },
    cancel: () => {
      cancelled = true
    },
  }
}
