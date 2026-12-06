## ADDED Requirements

### Requirement: Search inside conversations
The session search box SHALL also search inside conversations. When the query has at least one word, the list SHALL show, below the sessions that match it, an **In conversations** section with the entries whose searchable text contains every word of the query as a whole word, case- and accent-insensitive. Each hit SHALL show the session title, the kind of entry (prompt, reply, thinking, tool, tool output, system), its relative time and a snippet with the matched words highlighted and an ellipsis where the snippet is cut. The hits of the device's history cache SHALL appear first, as soon as the cache answers; the daemon's `transcript.search` hits SHALL then be added below them, leaving out hits already listed (same session and entry key), and a "More results" row SHALL load the daemon's next page while it has one. When the computer cannot be reached, only the cache SHALL be searched and the section MUST say that the results come from this device only. Hits SHALL follow the profile and state filters (hidden sessions included: the search is explicit), and hits of sessions the computer no longer reports are left out. Tapping a hit SHALL open the session at that entry (see "Find in conversation"). The search placeholder SHALL say that it searches sessions and conversations, and every label MUST be translated.

#### Scenario: Cache first, daemon after
- **WHEN** the user types "connection pool", the cache has one matching reply and the daemon answers with that reply and an older prompt of another session
- **THEN** the section lists the cached reply first and then the older prompt, and the reply is listed once

#### Scenario: Highlighted snippet
- **WHEN** a hit's entry reads "Raise the connection pool to 20" and the query is "pool"
- **THEN** its snippet shows the text with "pool" highlighted

#### Scenario: Offline search
- **WHEN** the computer is unreachable and the user searches for a word of a cached conversation
- **THEN** the cached hit is listed and the section says the results come from this device only

#### Scenario: Open at the entry
- **WHEN** the user taps a hit of an old prompt
- **THEN** the session opens scrolled to that prompt, outlined, with the find bar open on the query

#### Scenario: Filters apply
- **WHEN** the `ended` chip is selected and the query matches entries of a running and an ended session
- **THEN** only the ended session's hits are listed
