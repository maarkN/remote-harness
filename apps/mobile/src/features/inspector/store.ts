import { create } from 'zustand'
import { revealPane, togglePane } from '@/core/layout/panes'
import { setPanesHidden, usePanesStore } from '@/core/layout/panes-store'
import type { PaneMode } from '@/core/layout/width-class'
import { clampInspectorWidth, INSPECTOR_DEFAULT_WIDTH, type InspectorTab } from './logic'

type InspectorState = { open: boolean; tab: InspectorTab; width: number }

/** Tablet inspector: whether the side sheet is open (two columns), the tab and the width. */
export const useInspectorStore = create<InspectorState>(() => ({
  open: false,
  tab: 'terminal',
  width: INSPECTOR_DEFAULT_WIDTH,
}))

export function setInspectorOpen(open: boolean): void {
  useInspectorStore.setState({ open })
}

function applyInspector(next: { hidden: boolean; open: boolean }): void {
  if (next.open !== useInspectorStore.getState().open) setInspectorOpen(next.open)
  if (next.hidden !== usePanesStore.getState().inspectorHidden)
    setPanesHidden({ inspectorHidden: next.hidden })
}

const inspectorState = () => ({
  hidden: usePanesStore.getState().inspectorHidden,
  open: useInspectorStore.getState().open,
})

/**
 * The inspector's toggle (#653): hides or shows the third column on wide screens (remembered on the
 * device), opens or closes the side sheet on two columns.
 */
export function toggleInspector(mode: PaneMode): void {
  applyInspector(togglePane(mode, inspectorState()))
}

/** Shows the inspector in either layout (⌘T, the terminal tab). */
export function revealInspector(mode: PaneMode): void {
  applyInspector(revealPane(mode, inspectorState()))
}

export function setInspectorTab(tab: InspectorTab): void {
  useInspectorStore.setState({ tab })
}

export function setInspectorWidth(width: number): void {
  useInspectorStore.setState({ width: clampInspectorWidth(width) })
}
