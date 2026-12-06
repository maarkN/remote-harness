import { create } from 'zustand'

/** How the outcome went: picks the icon and the haptic. */
export type StatusTone = 'success' | 'error' | 'info'

/** One tap that follows the outcome ("Open", "Undo"). */
export type StatusAction = { label: string; onPress: () => void }

/**
 * A transient status (#655): one line at the bottom of the screen saying how a quick action went,
 * instead of an alert that only informs or only reports a failure.
 */
export type Status = {
  /** A fresh one per occurrence: a newer status restarts the timer even with the same text. */
  id: string
  message: string
  /** A second, quieter line: why it failed, what was done. */
  detail?: string
  tone: StatusTone
  action?: StatusAction
}

type StatusStore = {
  current: Status | null
  show(status: Omit<Status, 'id'>): string
  /** Hides `id` (a stale timer must not hide a newer status); without an id, whatever is shown. */
  dismiss(id?: string): void
}

let sequence = 0

export const useStatusStore = create<StatusStore>((set) => ({
  current: null,
  show: (status) => {
    sequence += 1
    const id = `status-${sequence}`
    set({ current: { ...status, id } })
    return id
  },
  dismiss: (id) => set((state) => (id === undefined || state.current?.id === id ? { current: null } : state)),
}))

/** Shows a transient status from anywhere (components, menus, plain functions). Returns its id. */
export function showStatus({
  message,
  tone = 'info',
  detail,
  action,
}: {
  message: string
  tone?: StatusTone
  detail?: string
  action?: StatusAction
}): string {
  return useStatusStore.getState().show({
    message,
    tone,
    ...(detail ? { detail } : {}),
    ...(action ? { action } : {}),
  })
}

/** A quick action failed: what failed, and why. */
export function showFailure(message: string, detail?: string): string {
  return showStatus({ message, tone: 'error', ...(detail ? { detail } : {}) })
}

/** Hides the status `id`, or whatever is shown. */
export function dismissStatus(id?: string): void {
  useStatusStore.getState().dismiss(id)
}
