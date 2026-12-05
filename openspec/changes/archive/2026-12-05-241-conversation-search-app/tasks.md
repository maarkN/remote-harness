## 1. Shared matching

- [x] 1.1 Move `fold`, `queryTerms`, `matchRanges` and `snippetAround` to `packages/protocol/src/search-match.ts` (exported from the package), point the daemon's search service at them, remove `apps/daemon/src/features/search/match.ts`, move their unit tests to `packages/protocol/test/search-match.test.ts`, and verify the protocol and daemon tests pass

## 2. History cache

- [x] 2.1 `ftsQuery` from the query's words; `HistoryDb.search(computer, text, { stream?, limit })` returning stream, entry and indexed text, main streams only without `stream`; and verify `history-db.test.ts` covers main streams, one stream and punctuation

## 3. Search logic (app)

- [x] 3.1 `features/search/hits.ts`: cache hit from a row, merge without duplicates, ordering by session recency then entry, filter by the list's profile and state filters, find order and position helpers, highlight runs with ellipses; and verify `hits.test.ts`
- [x] 3.2 `features/conversation`: `timelineKeyOf` (the item holding an entry) and `loadUntil` (older pages until a cursor, shared in-flight `loadOlder`, page size parameter); and verify their tests

## 4. Session list

- [x] 4.1 `useConversationSearch`: cache first, then `transcript.search` pages while connected, stale answers dropped, offline and failure states
- [x] 4.2 `SessionsScreen` rows of four kinds (session, section header, hit, More results), the hit row with title, kind, time and highlighted snippet, opening the session at the hit; placeholder updated

## 5. Find in conversation

- [x] 5.1 `find-store.ts` (open bar, query, hit to land on, outlined item) and `useFindInConversation` (loaded entries, cache, daemon pages, newest first, previous/next, going to a match)
- [x] 5.2 `FindBar` above the conversation, outline of the current match in `ConversationScreen`, landing on a tapped list hit
- [x] 5.3 "Find in conversation" cell in the session sheet (`session-menu.ts`, `SessionSheet.tsx`, session route), and verify `session-menu.test.ts`

## 6. Demo, i18n, verification

- [x] 6.1 Demo daemon answers `transcript.search` over its conversations (paged by offset), and verify a demo test
- [x] 6.2 Labels in en-US, pt-BR and es-ES, and verify the i18n parity tests
- [x] 6.3 "Using the app" docs page in en-US, pt-BR and es-ES: the search inside conversations and find in conversation, and verify the web tests
- [x] 6.4 `pnpm turbo run typecheck test` (without the Go relay), Biome with `--error-on-warnings`, the React Compiler report and `npx expo export --platform ios` are green
