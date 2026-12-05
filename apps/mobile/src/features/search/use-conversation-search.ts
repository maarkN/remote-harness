import { useEffect, useRef, useState } from 'react'
import { useConnectionStore, useDaemonClient } from '@/core/connection'
import { activeHistory } from '@/features/history/active'
import { useSessionsStore } from '../sessions/store'
import { orderHits } from './hits'
import { IDLE_LIST_SEARCH, type ListSearch, type ListSearchState, startListSearch } from './list-search'
import { cacheHits, daemonPage, LIST_PAGE } from './sources'

export type ConversationSearch = ListSearchState & {
  /** Loads the daemon's next page ("More results"). */
  more: () => void
}

/**
 * The session list's search inside conversations for `query` (already debounced): the device's
 * history cache first, in the daemon's order, then `transcript.search` pages while the computer is
 * connected. A new query, computer or connection starts over.
 */
export function useConversationSearch(query: string): ConversationSearch {
  const client = useDaemonClient()
  const connected = useConnectionStore((s) => s.status === 'open')
  const [state, setState] = useState<ListSearchState>(IDLE_LIST_SEARCH)
  const run = useRef<ListSearch | null>(null)

  useEffect(() => {
    const search = startListSearch(
      query,
      {
        cache: async (text) => {
          const hits = await cacheHits(await activeHistory().catch(() => null), text)
          return orderHits(hits, useSessionsStore.getState().sessions)
        },
        daemon: (text, cursor) =>
          client && connected
            ? daemonPage(client, text, { limit: LIST_PAGE, ...(cursor === undefined ? {} : { cursor }) })
            : null,
      },
      setState,
    )
    run.current = search
    return () => search.cancel()
  }, [query, client, connected])

  return { ...state, more: () => run.current?.more() }
}
