import { create } from 'zustand'

/** What a picker screen pushed inside New session hands back to the form (#649). */
export type NewSessionPick =
  | { kind: 'cwd'; cwd: string }
  | { kind: 'model'; model: string }
  | { kind: 'template'; text: string }

/**
 * The pick waiting for the New session form. The form stays mounted under the pushed picker, so it
 * reads the pick when it shows again and clears it; nothing else is kept.
 */
export const useNewSessionPicks = create<{ pick: NewSessionPick | null }>(() => ({ pick: null }))

/** A picker chose: the form takes it on its next render. */
export function handPick(pick: NewSessionPick): void {
  useNewSessionPicks.setState({ pick })
}

/** The waiting pick, once: it is cleared as it is read. */
export function takePick(): NewSessionPick | null {
  const { pick } = useNewSessionPicks.getState()
  if (pick) useNewSessionPicks.setState({ pick: null })
  return pick
}
