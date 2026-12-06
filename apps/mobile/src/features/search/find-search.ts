import { hasSearchWords, mergeFindHits, type SearchHit } from './hits'
import type { SearchPage } from './sources'

/** What the find bar of a conversation shows. */
export type FindState = {
  /** The conversation's matches from every source, newest first. */
  hits: SearchHit[]
  /** Index of the current match in `hits`; -1 without one. */
  position: number
  /** A source has not answered yet (the count may still grow). */
  searching: boolean
  /** The daemon has more pages: the count is a lower bound. */
  hasMore: boolean
}

export const IDLE_FIND: FindState = { hits: [], position: -1, searching: false, hasMore: false }

/** What the find bar says: nothing yet, still searching, no matches, or "current/total(+)". */
export type FindStatus =
  | { kind: 'empty' }
  | { kind: 'searching' }
  | { kind: 'none' }
  | { kind: 'at'; current: number; total: number; more: boolean }

export function findStatus(query: string, state: FindState): FindStatus {
  if (!hasSearchWords(query)) return { kind: 'empty' }
  if (state.hits.length === 0) return state.searching ? { kind: 'searching' } : { kind: 'none' }
  return {
    kind: 'at',
    current: Math.max(0, state.position) + 1,
    total: state.hits.length,
    more: state.hasMore,
  }
}

export type FindSources = {
  /** Matches among the entries already loaded in the conversation. */
  loaded(query: string): SearchHit[]
  /** Matches in the history cache. */
  cache(query: string): Promise<SearchHit[]>
  /** A page of the daemon's search in this conversation; null when the computer cannot be reached. */
  daemon(query: string, cursor: string | undefined): Promise<SearchPage> | null
}

export type FindRun = {
  /** Previous match: the next older one (asks the daemon's next page past the oldest known). */
  older(): void
  /** Next match: the next newer one. */
  newer(): void
  cancel(): void
}

/**
 * One find in a conversation. Matches come from the loaded entries, the cache and the daemon,
 * merged once each, newest first. The first matches go to `target` when given (a hit tapped in
 * the session list), else to the newest; later answers keep the current match. Every move calls
 * `go` with the match to show.
 */
export function startFind(
  query: string,
  target: SearchHit | null,
  sources: FindSources,
  onChange: (state: FindState) => void,
  go: (hit: SearchHit) => void,
): FindRun {
  if (!hasSearchWords(query)) {
    onChange(IDLE_FIND)
    return { older: () => undefined, newer: () => undefined, cancel: () => undefined }
  }
  let cancelled = false
  const loaded = sources.loaded(query)
  let cached: SearchHit[] = []
  let remote: SearchHit[] = []
  let nextCursor: string | null = null
  let cacheDone = false
  let daemonBusy = false
  let current: string | null = null
  // Past the oldest known match while the daemon had more: move once its page arrives.
  let olderWanted = false
  let state = IDLE_FIND

  const emit = () => {
    if (!cancelled) onChange(state)
  }
  const moveTo = (position: number) => {
    const hit = state.hits[position]
    if (!hit) return
    current = hit.key
    state = { ...state, position }
    emit()
    go(hit)
  }
  const update = () => {
    if (cancelled) return
    const hits = mergeFindHits(target ? [target] : [], loaded, cached, remote)
    const searching = !cacheDone || daemonBusy
    state = {
      hits,
      position: current === null ? -1 : hits.findIndex((h) => h.key === current),
      searching,
      hasMore: nextCursor !== null,
    }
    if (current === null && hits.length > 0) {
      const first = target ? hits.findIndex((h) => h.key === target.key) : 0
      moveTo(Math.max(0, first))
      return
    }
    if (olderWanted && !daemonBusy) {
      olderWanted = false
      if (state.position < hits.length - 1) {
        moveTo(state.position + 1)
        return
      }
    }
    emit()
  }

  const page = () => {
    const request = sources.daemon(query, nextCursor ?? undefined)
    if (!request) {
      nextCursor = null
      return
    }
    daemonBusy = true
    request.then(
      (result) => {
        remote = [...remote, ...result.hits]
        nextCursor = result.nextCursor
        daemonBusy = false
        update()
      },
      () => {
        nextCursor = null
        daemonBusy = false
        olderWanted = false
        update()
      },
    )
  }

  sources.cache(query).then(
    (hits) => {
      cached = hits
      cacheDone = true
      update()
    },
    () => {
      cacheDone = true
      update()
    },
  )
  page()
  update()

  return {
    older: () => {
      if (cancelled) return
      if (state.position >= 0 && state.position < state.hits.length - 1) {
        moveTo(state.position + 1)
        return
      }
      // The daemon is still answering: move once its page is in.
      if (daemonBusy) {
        olderWanted = true
        return
      }
      if (nextCursor === null) return
      olderWanted = true
      page()
      update()
    },
    newer: () => {
      if (cancelled || state.position <= 0) return
      moveTo(state.position - 1)
    },
    cancel: () => {
      cancelled = true
    },
  }
}
