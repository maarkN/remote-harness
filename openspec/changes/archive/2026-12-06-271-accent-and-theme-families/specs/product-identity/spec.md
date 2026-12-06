## MODIFIED Requirements

### Requirement: Product accent and agent colors
Amber `#E8A33D` SHALL be the product accent of Remote Harness in the app, the notifications and the brand surfaces. Claude orange `#D97757` SHALL identify the Claude Code agent only, next to the other agents' colors (Codex `#2FBF8F`, Gemini `#E3729E`, Kimi `#5B9BF5`, Qwen `#8C6CF5`), and MUST NOT be used as the product accent. Among the session states the accent SHALL mark only a session that waits for the user ("your turn"); a running session is neutral, and the warning color (`#F3DC7A` in the Dark theme) is kept for warnings, so working and waiting never read as two shades of yellow.

#### Scenario: Running and waiting sessions
- **WHEN** one session is running and another waits for a permission
- **THEN** the waiting state uses the amber accent with its hourglass and the running state the neutral text color with its spinning arc

#### Scenario: Android notification accent
- **WHEN** a push notification is shown on Android
- **THEN** its accent color is amber
