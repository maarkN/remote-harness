import { Keyboard } from 'react-native'
import { openSession } from '../sessions/open-session'
import { openFind } from './find-store'
import type { SearchHit } from './hits'

/** Opens the session of a hit at its entry: the find bar opens with the query, on that hit. */
export function openConversationHit(hit: SearchHit, query: string): void {
  Keyboard.dismiss()
  openFind(hit.sessionId, query, hit)
  openSession(hit.sessionId)
}
