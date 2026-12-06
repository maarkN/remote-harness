/**
 * One sheet on screen at a time (#649). A sheet asks for the slot when it should show and presents
 * only once it has it; it gives the slot back once it is fully gone, and the next sheet waiting
 * presents then. That keeps a sheet from opening on top of another, and on iOS from being presented
 * while the previous one is still animating away (UIKit drops that presentation).
 */
export type SheetQueue = {
  /** `present` runs now if the slot is free, else when this sheet's turn comes. */
  request: (id: string, present: () => void) => void
  /** Stops waiting (hidden before its turn came); no effect on the sheet that has the slot. */
  withdraw: (id: string) => void
  /** The sheet is gone: frees the slot if it holds it and presents the next one waiting. */
  release: (id: string) => void
  /** The sheet that holds the slot (shown or still closing), if any. */
  active: () => string | null
}

export function createSheetQueue(): SheetQueue {
  let active: string | null = null
  let waiting: { id: string; present: () => void }[] = []

  const withdraw = (id: string) => {
    waiting = waiting.filter((entry) => entry.id !== id)
  }

  return {
    request(id, present) {
      if (waiting.some((entry) => entry.id === id)) return
      // Shown again while it is still closing: it presents again once that dismissal ends.
      if (active === id) {
        waiting.unshift({ id, present })
        return
      }
      if (active === null) {
        active = id
        present()
        return
      }
      waiting.push({ id, present })
    },
    withdraw,
    release(id) {
      if (active !== id) {
        withdraw(id)
        return
      }
      active = null
      const next = waiting.shift()
      if (!next) return
      active = next.id
      next.present()
    },
    active: () => active,
  }
}

/** The app's single queue. */
export const sheetQueue = createSheetQueue()

/** Whether a sheet is on screen or still closing: shortcuts that would open another one wait. */
export function sheetPresented(): boolean {
  return sheetQueue.active() !== null
}
