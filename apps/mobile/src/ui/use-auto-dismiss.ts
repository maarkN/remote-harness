import { useEffect, useRef, useState } from 'react'
import { AccessibilityInfo } from 'react-native'

/** Whether a screen reader (VoiceOver, TalkBack) is running, kept current while mounted. */
export function useScreenReader(): boolean {
  const [enabled, setEnabled] = useState(false)
  useEffect(() => {
    let live = true
    void AccessibilityInfo.isScreenReaderEnabled()
      .then((on) => {
        if (live) setEnabled(on)
      })
      .catch(() => undefined)
    const subscription = AccessibilityInfo.addEventListener('screenReaderChanged', setEnabled)
    return () => {
      live = false
      subscription.remove()
    }
  }, [])
  return enabled
}

/**
 * The timer of something that goes away on its own (#655): `onDismiss` after `ms`, restarted by a
 * new `id`, and never while a screen reader runs (HIG: "Minimize use of time-boxed interface
 * elements"), where the caller shows a Dismiss button instead. `announcement` is read out once per
 * `id` (iOS needs it; Android also reads the live region). Returns whether a screen reader runs.
 */
export function useAutoDismiss(
  id: string | null,
  ms: number,
  onDismiss: () => void,
  announcement?: string,
): boolean {
  const screenReader = useScreenReader()
  const dismiss = useRef(onDismiss)
  dismiss.current = onDismiss
  const said = useRef(announcement)
  said.current = announcement
  useEffect(() => {
    if (id !== null && said.current) AccessibilityInfo.announceForAccessibility(said.current)
  }, [id])
  useEffect(() => {
    if (id === null || screenReader) return
    const timer = setTimeout(() => dismiss.current(), ms)
    return () => clearTimeout(timer)
  }, [id, ms, screenReader])
  return screenReader
}
