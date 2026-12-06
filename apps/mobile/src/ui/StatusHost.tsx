import * as Haptics from 'expo-haptics'
import { useEffect } from 'react'
import { Platform } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { FullWindowOverlay } from 'react-native-screens'
import { useStatusStore } from '@/core/feedback/status-store'
import { space } from '@/core/theme'
import { TransientBar } from './TransientBar'

/** How long a transient status stays before it goes away on its own. */
export const STATUS_MS = 4_000

/**
 * Draws the transient status (#655) over every screen, above the home indicator and inside the safe
 * area on the sides (an iPhone in landscape, #668), with a success or error haptic when one appears.
 * On iOS it sits in a full-window overlay, so it also shows over modals and sheets. Mounted once in
 * the root layout; `showStatus` decides what it shows.
 */
export function StatusHost() {
  const status = useStatusStore((s) => s.current)
  const dismiss = useStatusStore((s) => s.dismiss)
  const insets = useSafeAreaInsets()
  const id = status?.id
  const tone = status?.tone
  useEffect(() => {
    if (!id) return
    if (tone === 'success')
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined)
    else if (tone === 'error')
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => undefined)
  }, [id, tone])
  if (!status) return null
  const bar = (
    <TransientBar
      id={status.id}
      message={status.message}
      {...(status.detail ? { detail: status.detail } : {})}
      tone={status.tone}
      {...(status.action ? { action: status.action } : {})}
      ms={STATUS_MS}
      onDismiss={() => dismiss(status.id)}
      bottom={insets.bottom + space.md}
      sides={{ left: insets.left, right: insets.right }}
    />
  )
  return Platform.OS === 'ios' ? <FullWindowOverlay>{bar}</FullWindowOverlay> : bar
}
