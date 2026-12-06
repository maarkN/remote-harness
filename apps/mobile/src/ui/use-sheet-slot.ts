import { useEffect, useId, useState } from 'react'
import { Platform } from 'react-native'
import { sheetQueue } from './sheet-queue'

/**
 * How long after hiding a sheet the slot is freed when iOS never reports the dismissal: after a
 * swipe the controller is already gone, and an unmounted modal has no `onDismiss` left to call.
 * Longer than the system's dismissal animation.
 */
const DISMISS_FALLBACK_MS = 600

/** Fallback timers of sheets closing, by sheet: `onDismiss` clears them. */
const fallbacks = new Map<string, ReturnType<typeof setTimeout>>()

function released(id: string) {
  const timer = fallbacks.get(id)
  if (timer !== undefined) clearTimeout(timer)
  fallbacks.delete(id)
  sheetQueue.release(id)
}

/**
 * The sheet's place in the one-at-a-time queue (`sheet-queue.ts`): `presented` turns true once
 * `visible` is and no other sheet is up or closing. Hand `onDismiss` to the modal: on iOS the slot
 * is freed when the dismissal animation ends (or after a short fallback); Android dialogs go at once.
 */
export function useSheetSlot(visible: boolean): { presented: boolean; onDismiss: () => void } {
  const id = useId()
  const [presented, setPresented] = useState(false)

  useEffect(() => {
    if (!visible) {
      sheetQueue.withdraw(id)
      setPresented(false)
      return
    }
    sheetQueue.request(id, () => setPresented(true))
  }, [visible, id])

  // Unmounted while waiting: it no longer wants the slot.
  useEffect(() => () => sheetQueue.withdraw(id), [id])

  // Shown → hidden (or unmounted while shown): the slot frees once the sheet is gone.
  useEffect(() => {
    if (!presented) return
    return () => {
      if (Platform.OS !== 'ios') {
        sheetQueue.release(id)
        return
      }
      fallbacks.set(
        id,
        setTimeout(() => released(id), DISMISS_FALLBACK_MS),
      )
    }
  }, [presented, id])

  return { presented, onDismiss: () => released(id) }
}
