import { useEffect, useRef, useState } from 'react'
import { useConnectionStore, useDaemonClient } from '@/core/connection'
import { useDebounced } from '@/core/utils/use-debounced'
import { activeHistory } from '@/features/history/active'
import { selectStream, useTranscriptStore } from '../conversation/store'
import { type FindRun, type FindState, IDLE_FIND, startFind } from './find-search'
import type { FindBar } from './find-store'
import { entriesHits, type SearchHit } from './hits'
import { cacheHits, daemonPage, FIND_PAGE } from './sources'

/** The find bar searches once typing pauses this long. */
const FIND_DEBOUNCE_MS = 250
/** Cache rows read for one conversation. */
const FIND_CACHE_LIMIT = 200

export type FindInConversation = FindState & {
  /** The query the matches are for (the bar's, once typing paused). */
  query: string
  older: () => void
  newer: () => void
}

/**
 * The matches of a conversation's find bar (`bar`, null while closed): the loaded entries, the
 * history cache and the daemon's search of that session, newest first. `go` shows a match; it is
 * called for the first match of a query and on every move.
 */
export function useFindInConversation(
  sessionId: string,
  bar: FindBar | null,
  go: (hit: SearchHit) => void,
): FindInConversation {
  const client = useDaemonClient()
  const connected = useConnectionStore((s) => s.status === 'open')
  const open = bar !== null
  // The query and the hit to land on settle together: typing after landing on a tapped hit must not
  // send the old query to its newest match before the new one applies.
  const settled = useDebounced(bar, FIND_DEBOUNCE_MS)
  const query = settled?.query ?? ''
  const target = settled?.target ?? null
  const [state, setState] = useState<FindState>(IDLE_FIND)
  const run = useRef<FindRun | null>(null)

  useEffect(() => {
    if (!open) {
      setState(IDLE_FIND)
      return
    }
    const find = startFind(
      query,
      target,
      {
        loaded: (text) =>
          entriesHits(sessionId, selectStream(sessionId)(useTranscriptStore.getState()).entries, text),
        cache: async (text) =>
          cacheHits(await activeHistory().catch(() => null), text, {
            stream: sessionId,
            limit: FIND_CACHE_LIMIT,
          }),
        daemon: (text, cursor) =>
          client && connected
            ? daemonPage(client, text, {
                sessionId,
                limit: FIND_PAGE,
                ...(cursor === undefined ? {} : { cursor }),
              })
            : null,
      },
      setState,
      go,
    )
    run.current = find
    return () => find.cancel()
  }, [open, query, target, sessionId, client, connected, go])

  return {
    ...state,
    query,
    older: () => run.current?.older(),
    newer: () => run.current?.newer(),
  }
}
