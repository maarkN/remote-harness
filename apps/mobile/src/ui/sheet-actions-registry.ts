/**
 * Who draws Cancel and the confirm action in a sheet's top bar (#650). Several forms can sit in one
 * sheet over time (the schedule editor, then a template editor on its templates page): each one
 * registers its actions, or `null` while it shows none, and the latest one to start showing them
 * wins. When it stops, the one it covered comes back.
 */
export type ActionsRegistry<T> = {
  /** Sets (or clears, with `null`) a form's actions; returns the actions to draw now. */
  set: (id: string, value: T | null) => T | null
  /** The actions to draw now, if any. */
  active: () => T | null
}

export function createActionsRegistry<T>(): ActionsRegistry<T> {
  let order = 0
  const entries = new Map<string, { order: number; value: T }>()
  const active = (): T | null => {
    let latest: { order: number; value: T } | null = null
    for (const entry of entries.values()) if (!latest || entry.order > latest.order) latest = entry
    return latest?.value ?? null
  }
  return {
    set(id, value) {
      if (value === null) entries.delete(id)
      else {
        const current = entries.get(id)
        entries.set(id, { order: current?.order ?? ++order, value })
      }
      return active()
    },
    active,
  }
}
