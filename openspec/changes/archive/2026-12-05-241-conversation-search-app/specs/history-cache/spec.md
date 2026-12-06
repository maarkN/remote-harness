## MODIFIED Requirements

### Requirement: Search index
The cache SHALL keep an FTS5 full-text index over each cached entry's text (prompt and reply text, thinking, tool name and its main input, tool result content, system text), updated with the entries, for searching inside conversations. A search SHALL take the words of the query (runs of letters and digits, so punctuation never reads as query syntax), require every word, and return the matched entries of one computer with their session: of every main conversation (not subagent streams), or of one session's conversation. It SHALL answer without the network, so the app can search offline.

#### Scenario: Indexed reply
- **WHEN** a reply containing "connection pool" is cached
- **THEN** a full-text query for "pool" over that computer's entries finds it

#### Scenario: Main conversations only
- **WHEN** a subagent's stream and its session's conversation both have an entry with "pool"
- **THEN** a search for "pool" returns the conversation's entry only

#### Scenario: One session
- **WHEN** two sessions have entries with "pool" and the search names one of them
- **THEN** only that session's entries are returned
