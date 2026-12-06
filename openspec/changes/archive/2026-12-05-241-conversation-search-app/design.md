## Context

Change 203 added `transcript.search` to the daemon: whole-word, case- and accent-insensitive matching over `searchText(entry)`, newest session and entry first, pages of at most 50 hits with an opaque `nextCursor`, and each hit carrying the entry (`sessionId`, `key`, `cursor`, `index`, `kind`, `timestamp`) plus a snippet with `ranges`. The device's history cache (`core/storage/history`) indexes the same `searchText` with FTS5 `unicode61`, keyed by computer and stream (`sessionId`, or `sessionId#agentId` for subagents); its `search()` returns `{ stream, key }` only. The session list (`SessionsScreen`) is one FlashList of sessions filtered by title and folder. The conversation (`ConversationScreen`) is a FlashList of timeline items built from the loaded entries; older pages come from the cache, then the daemon (`loadOlder`), and the prompt history already scrolls to an item with `scrollToItem` after `leaveEnd()`.

## Goals / Non-Goals

- Goal: hits from the cache on screen without waiting for the network, the daemon's hits added without duplicates, the same snippet and highlight for both.
- Goal: opening a hit, or moving between matches, lands on the entry even when it is far older than the loaded pages.
- Goal: no extra work for the list or the conversation while nobody searches.
- Non-goal: highlighting the matched words inside the rendered messages (markdown, tool cards). The current match is outlined as a whole.
- Non-goal: searching subagent transcripts (the daemon does not either).
- Non-goal: a keyboard shortcut for find in conversation (⌘F already focuses the list search).

## Decisions

- **Match helpers in the protocol package**: `fold`, `queryTerms`, `matchRanges` and `snippetAround` move from `apps/daemon/src/features/search/match.ts` to `packages/protocol/src/search-match.ts`, as `searchText()` did in 203. The app builds a cache hit by running them over the row's indexed text, so a cache hit and a daemon hit for the same entry carry the same snippet and ranges. A cache row the helpers do not match (FTS5 folds a few characters differently) is still a hit, with the start of its text as the snippet and no highlight.
- **Cache query from the query's words**: `ftsQuery` takes the runs of letters and digits of the query (the same words `queryTerms` sees), each as a quoted FTS5 phrase. Before, it split on whitespace, so "foo-bar" was one phrase while the daemon required "foo" and "bar" anywhere.
- **`HistoryDb.search(computer, text, { stream?, limit })` returns entries**: the stream, the parsed entry and its indexed text. Without `stream` it keeps main conversations only (`instr(stream, '#') = 0`).
- **Hit identity is session + entry key**: the merge keeps cache hits in their order, then appends daemon hits whose identity was not listed yet (also across daemon pages). Rows on screen never move when the daemon answers.
- **Cache hits are ordered like the daemon's**: by session recency (the session list's `updatedAt`), then by entry order, newest first. FTS5 `rank` only chooses which 50 rows come back.
- **One list for sessions and hits**: the session FlashList takes rows of four kinds (session, section header, hit, "More results"), sessions first, so keyboard navigation indices and scrolling stay as they were. The section header carries its state (searching, offline, failed) in its row object, so a new state is a new row and nothing else re-renders. Alternative considered: a `ListFooterComponent`; rejected because it is not virtualized and could hold 100+ rows.
- **List search hook** (`useConversationSearch`): per debounced query, a generation counter discards stale answers; the cache answers first, then `transcript.search` (limit 20) when the connection is open; "More results" sends `nextCursor`. In the demo the cache is absent and the demo daemon answers.
- **Find state in a store** (`features/search/find-store.ts`): per session, whether the bar is open, its query, the hit to land on (set by a tapped list hit before `openSession`) and the timeline item to outline. A store, because the tapped hit crosses screens and the tablet keeps the list and the conversation mounted together.
- **The bar's query and its hit to land on are debounced together**, so typing after landing on a tapped hit does not send the old query to its newest match first.
- **Find matches**: the loaded entries are searched in memory (instant, also in the demo), the cache with the session's stream and the daemon with `sessionId`; merged by entry key and sorted by `cursor`, `index`, newest first. The daemon's next page is fetched when the user moves past the oldest known match.
- **Reaching an entry**: `loadUntil(client, sessionId, cursor)` first waits for the conversation's first page (`streamReady`: a conversation opened on a tapped hit has nothing to scroll to before it), then calls `loadOlder` with pages of 200 until the oldest loaded entry is at or before the cursor, the transcript has no more pages, or a page brings nothing new. `loadOlder` returns the load already in flight instead of returning at once, so a scroll-triggered load and a jump do not race. The entry's timeline item is the item with its key, or the tool or workflow item that holds it as result or notification (`timelineKeyOf`).
- **Outline**: `renderItem` wraps the item whose key is the current match in an outlined view; it depends on that key only, so the conversation re-renders its visible items when the current match changes, never while streaming.
- **Demo search**: the demo daemon runs the shared helpers over its sessions' entries, newest session and entry first, with an offset as cursor.

## Risks / Trade-offs

- [A match very far back loads many pages] → pages of 200 from the cache first, then the daemon; the loop stops when a page brings nothing.
- [The outlined item is remounted when it gets its wrapper, losing local state such as an expanded tool card] → accepted; it happens once per move between matches.
- [Cache and daemon disagree on a few folded characters] → the daemon's hit is added if the cache missed it; a cache hit without ranges shows unhighlighted.
- [Offline, a match whose entry is neither loaded nor cached cannot be reached] → it cannot be listed either: offline matches come from the loaded entries and the cache only.
