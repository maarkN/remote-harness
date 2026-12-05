## Why

The session search only matches titles and folders, so there is no way to find what was said in a conversation (#372). Both halves of the index exist now: the device's history cache keeps an FTS5 index of cached entries (#361) and the daemon answers `transcript.search` over every transcript (#533, change 203). What is missing is the app: showing those hits, merging the two sources, and opening a conversation at a hit.

## What Changes

- The session list's search box also searches inside conversations. Below the matching sessions, an **In conversations** section lists entries that contain every word of the query, each with the session title, the entry kind, its time and a snippet with the matched words highlighted.
  - The device's history cache answers first (instantly, also offline); the daemon's `transcript.search` results merge in below without duplicates (same session and entry key), paged with "More results".
  - Offline (or in a computer that cannot be reached), only the cache answers, and the section says so.
  - Hits follow the profile and state filters; hits of sessions the computer no longer reports are left out.
- Tapping a hit opens the session at that entry: older pages are loaded until the entry is in the conversation, the conversation scrolls to it and outlines it, and the find bar opens with the query.
- **Find in conversation**: a new "Find in conversation" cell in the session sheet opens a find bar above the conversation, with the match count, previous (older) and next (newer) buttons and a close button.
  - Its hits come from the loaded entries, the history cache and the daemon (`transcript.search` with the session id), merged without duplicates, newest first. Moving to a hit loads older pages as needed, scrolls to it and outlines it.
- The whole-word matching and the snippet helpers the daemon uses (`fold`, `queryTerms`, `matchRanges`, `snippetAround`) move to `@remote-harness/protocol`, like `searchText()` did, so a cache hit gets the same snippet and highlights as a daemon hit.
- The history cache search returns the matched entries of main conversations (not subagent streams, which the daemon does not search either), optionally of one session, and builds its FTS query from the query's words.
- The offline demo answers `transcript.search` over its fictional conversations instead of an empty page.
- Labels in pt-BR, en-US and es-ES; the session search placeholder now says it searches conversations too.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `app-session-list`: new requirement "Search inside conversations".
- `app-conversation`:
  - new requirement "Find in conversation";
  - "Session options menu": the grid gains "Find in conversation".
- `history-cache`: "Search index" says what a search returns (entries of main conversations, optionally of one session) and that it answers offline.
- `demo-mode`: "In-app offline demo" searches the demo conversations.

## Impact

- `packages/protocol`: `search-match.ts` (moved from the daemon), exported from the package; tests move with it.
- Daemon: `features/search/service.ts` imports the helpers from the protocol package; `match.ts` is removed. No behavior change.
- App:
  - `core/storage/history/history-db.ts`: `search()` returns entries, filters main streams or one stream, words-only FTS query.
  - New `features/search/`: hit building, merge and ordering, highlight runs, the list search hook, the find store and hook, the find bar and the hit rows.
  - `features/sessions/SessionsScreen.tsx`: the list mixes session rows with the conversation section.
  - `features/conversation/`: loading older pages up to an entry, the timeline item of an entry, the find bar and the outline of the current hit; `session-menu.ts` and `SessionSheet.tsx`: the new cell.
  - `features/demo/demo-daemon.ts`: the demo search.
  - i18n catalogs.
- No protocol message changes.
