import { create } from 'zustand'
import type { SearchHit } from './hits'

/** The find bar of one conversation. */
export type FindBar = {
  /** The text typed in the bar. */
  query: string
  /** The match to land on first (a hit tapped in the session list); null goes to the newest. */
  target: SearchHit | null
}

type FindStore = {
  /** Open find bars, by session id. */
  bars: Record<string, FindBar>
  /** The timeline item of the current match, outlined in the conversation, by session id. */
  outlined: Record<string, string>
}

export const useFindStore = create<FindStore>(() => ({ bars: {}, outlined: {} }))

/** Opens a conversation's find bar, with a query and the match to land on when given. */
export function openFind(sessionId: string, query = '', target: SearchHit | null = null): void {
  useFindStore.setState((state) => ({ bars: { ...state.bars, [sessionId]: { query, target } } }))
}

/** Closes the find bar and removes the outline. */
export function closeFind(sessionId: string): void {
  useFindStore.setState((state) => {
    const { [sessionId]: _bar, ...bars } = state.bars
    const { [sessionId]: _outlined, ...outlined } = state.outlined
    return { bars, outlined }
  })
}

/** A new query typed in the bar: it goes to its own newest match. */
export function setFindQuery(sessionId: string, query: string): void {
  useFindStore.setState((state) =>
    state.bars[sessionId] ? { bars: { ...state.bars, [sessionId]: { query, target: null } } } : state,
  )
}

export function setOutlined(sessionId: string, itemKey: string | null): void {
  useFindStore.setState((state) => {
    if (itemKey === null) {
      const { [sessionId]: _outlined, ...outlined } = state.outlined
      return { outlined }
    }
    return { outlined: { ...state.outlined, [sessionId]: itemKey } }
  })
}
