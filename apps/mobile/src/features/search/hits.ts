import {
  matchRanges,
  queryTerms,
  type Session,
  searchText,
  snippetAround,
  type TranscriptEntry,
  type TranscriptSearchHit,
} from '@remote-harness/protocol'
import { compareByRecency, matchesFilter, type SessionFilter } from '../sessions/filter'

/** A search hit, from the device's history cache or the daemon (`transcript.search`): same shape. */
export type SearchHit = TranscriptSearchHit

/** Whether `query` has a word to search for (punctuation alone does not). */
export function hasSearchWords(query: string): boolean {
  return queryTerms(query).length > 0
}

/** A hit's identity across the cache and the daemon: its session and the entry's key. */
export function hitId(hit: Pick<SearchHit, 'sessionId' | 'key'>): string {
  return `${hit.sessionId}\n${hit.key}`
}

/**
 * The hit of an entry whose searchable `text` matched: the snippet and highlights the daemon would
 * send for it. A cache row the matcher does not confirm (FTS5 folds a few characters differently)
 * keeps the start of its text, without highlights.
 */
export function entryHit(
  sessionId: string,
  entry: TranscriptEntry,
  text: string,
  terms: readonly string[],
): SearchHit {
  return {
    sessionId,
    key: entry.key,
    cursor: entry.cursor,
    index: entry.index,
    kind: entry.kind,
    timestamp: entry.timestamp,
    ...snippetAround(text, matchRanges(text, terms)),
  }
}

/** The loaded entries of a conversation that contain every word of `query`, newest first. */
export function entriesHits(
  sessionId: string,
  entries: readonly TranscriptEntry[],
  query: string,
): SearchHit[] {
  const terms = queryTerms(query)
  if (terms.length === 0) return []
  const hits: SearchHit[] = []
  for (const entry of entries) {
    const text = searchText(entry)
    const ranges = matchRanges(text, terms)
    if (ranges.length > 0) hits.push(entryHit(sessionId, entry, text, terms))
  }
  return hits.sort(compareNewest)
}

/** Later entries first: line cursor, then index inside the line. */
export function compareNewest(a: SearchHit, b: SearchHit): number {
  return b.cursor - a.cursor || b.index - a.index
}

/**
 * `first` in its order, then the hits of `more` not listed yet (same session and entry): rows on
 * screen never move when another source answers.
 */
export function mergeHits(
  first: readonly SearchHit[],
  ...more: readonly (readonly SearchHit[])[]
): SearchHit[] {
  const seen = new Set(first.map(hitId))
  const merged = [...first]
  for (const list of more) {
    for (const hit of list) {
      const id = hitId(hit)
      if (seen.has(id)) continue
      seen.add(id)
      merged.push(hit)
    }
  }
  return merged
}

/** The matches of one conversation from every source, once each, newest first (find in conversation). */
export function mergeFindHits(...lists: readonly (readonly SearchHit[])[]): SearchHit[] {
  return mergeHits([], ...lists).sort(compareNewest)
}

/**
 * Cache hits in the daemon's order: newest session first (by the list's `updatedAt`), newest entry
 * first inside each; hits of sessions the list does not know go last.
 */
export function orderHits(
  hits: readonly SearchHit[],
  sessions: Readonly<Record<string, Session>>,
): SearchHit[] {
  return [...hits].sort((a, b) => {
    const sa = sessions[a.sessionId]
    const sb = sessions[b.sessionId]
    if (a.sessionId === b.sessionId) return compareNewest(a, b)
    if (sa && sb) return compareByRecency(sa, sb) || a.sessionId.localeCompare(b.sessionId)
    if (sa || sb) return sa ? -1 : 1
    return a.sessionId.localeCompare(b.sessionId)
  })
}

/** The hits of listed sessions that pass the list's profile and state filters (the query is what found them). */
export function visibleHits(
  hits: readonly SearchHit[],
  sessions: Readonly<Record<string, Session>>,
  filter: SessionFilter,
): SearchHit[] {
  const byFilter = { ...filter, query: '' }
  return hits.filter((hit) => {
    const session = sessions[hit.sessionId]
    return session !== undefined && matchesFilter(session, byFilter)
  })
}

export type SnippetRun = { text: string; match: boolean }

/** A hit's snippet as plain and matched runs, with an ellipsis where the snippet is cut. */
export function snippetRuns(
  hit: Pick<SearchHit, 'snippet' | 'ranges' | 'cutStart' | 'cutEnd'>,
): SnippetRun[] {
  const { snippet } = hit
  const runs: SnippetRun[] = []
  const push = (text: string, match: boolean) => {
    if (!text) return
    const last = runs[runs.length - 1]
    if (last && last.match === match) last.text += text
    else runs.push({ text, match })
  }
  if (hit.cutStart) push('…', false)
  let at = 0
  for (const range of [...hit.ranges].sort((a, b) => a.start - b.start)) {
    const start = Math.max(range.start, at)
    const end = Math.min(range.end, snippet.length)
    if (end <= start) continue
    push(snippet.slice(at, start), false)
    push(snippet.slice(start, end), true)
    at = end
  }
  push(snippet.slice(at), false)
  if (hit.cutEnd) push('…', false)
  return runs
}
