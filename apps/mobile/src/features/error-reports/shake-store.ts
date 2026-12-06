import * as SecureStore from 'expo-secure-store'
import { create } from 'zustand'

const KEY = 'remote-harness.shake-to-report'

/**
 * Per device: whether shaking the phone offers "Report a problem" (#557). Off unless turned on
 * (#660): iOS already gives the shake to Undo while typing, and the report has its own Settings row.
 */
export const useShakeSettings = create<{ enabled: boolean }>(() => ({ enabled: false }))

/** Loads the saved choice; called once at app start. */
export async function restoreShakeSetting(): Promise<void> {
  const saved = await SecureStore.getItemAsync(KEY).catch(() => null)
  useShakeSettings.setState({ enabled: saved === 'on' })
}

export async function setShakeEnabled(enabled: boolean): Promise<void> {
  useShakeSettings.setState({ enabled })
  await SecureStore.setItemAsync(KEY, enabled ? 'on' : 'off').catch(() => undefined)
}
