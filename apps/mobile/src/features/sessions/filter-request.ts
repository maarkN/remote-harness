import { create } from 'zustand'
import type { StateFilter } from './filter'

/**
 * A state filter asked for from outside the list (the "Waiting for You" quick action, #666): the
 * session list applies it once and clears it.
 */
export const useStateFilterRequest = create<{ state: StateFilter | null }>(() => ({ state: null }))

export function requestStateFilter(state: StateFilter): void {
  useStateFilterRequest.setState({ state })
}
