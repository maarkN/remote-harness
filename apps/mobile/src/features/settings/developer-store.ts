import * as SecureStore from 'expo-secure-store'
import { create } from 'zustand'
import { useUpdatesStore } from '@/core/updates'
import { showDeveloperDetails } from './developer-unlock'

const KEY = 'remote-harness.developer-mode'

/** Per device: developer mode, off until the version is tapped seven times (#660). */
export const useDeveloperMode = create<{ enabled: boolean }>(() => ({ enabled: false }))

/** Loads the saved choice; called once at app start. */
export async function restoreDeveloperMode(): Promise<void> {
  const saved = await SecureStore.getItemAsync(KEY).catch(() => null)
  useDeveloperMode.setState({ enabled: saved === 'on' })
}

export async function setDeveloperMode(enabled: boolean): Promise<void> {
  useDeveloperMode.setState({ enabled })
  await SecureStore.setItemAsync(KEY, enabled ? 'on' : 'off').catch(() => undefined)
}

/** Whether Settings → App shows the runtime, the channel and the performance numbers. */
export function useDeveloperDetails(): boolean {
  const enabled = useDeveloperMode((s) => s.enabled)
  const channel = useUpdatesStore((s) => s.channel)
  return showDeveloperDetails(enabled, __DEV__, channel)
}
