/**
 * Whether the message input autocorrects (accents, typos): on with the setting, except while a
 * slash command or a `@` mention is being typed, where a correction would break it.
 */
export function composerAutocorrect(state: {
  enabled: boolean
  text: string
  /** An `@` or `/` autocomplete trigger is under the cursor. */
  triggerActive: boolean
}): boolean {
  if (!state.enabled || state.triggerActive) return false
  return !state.text.trimStart().startsWith('/')
}
