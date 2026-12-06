import * as SecureStore from 'expo-secure-store'
import { create } from 'zustand'

const PANES_KEY = 'remote-harness.hidden-panes'

type PanesState = { sidebarHidden: boolean; inspectorHidden: boolean }

/** Side columns the user hid on a wide screen (#653); remembered on the device, both shown by default. */
export const usePanesStore = create<PanesState>(() => ({ sidebarHidden: false, inspectorHidden: false }))

/** Loads the persisted choice; called once at app start. */
export async function restorePanes(): Promise<void> {
  const saved = await SecureStore.getItemAsync(PANES_KEY).catch(() => null)
  if (!saved) return
  try {
    const value: unknown = JSON.parse(saved)
    if (typeof value !== 'object' || value === null) return
    const { sidebarHidden, inspectorHidden } = value as Record<string, unknown>
    usePanesStore.setState({
      sidebarHidden: sidebarHidden === true,
      inspectorHidden: inspectorHidden === true,
    })
  } catch {
    // A broken value keeps both panes shown.
  }
}

export function setPanesHidden(patch: Partial<PanesState>): void {
  usePanesStore.setState(patch)
  void SecureStore.setItemAsync(PANES_KEY, JSON.stringify(usePanesStore.getState())).catch(() => undefined)
}
