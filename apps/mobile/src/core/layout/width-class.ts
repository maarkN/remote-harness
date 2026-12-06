export type WidthClass = 'compact' | 'regular'

/** One pane (phone, Split View one third, Slide Over), two columns, or three with the inspector. */
export type LayoutClass = 'compact' | 'regular' | 'wide'

export type PaneMode = 'none' | 'inline' | 'overlay'

/** Below this, list and detail don't comfortably fit side by side (iPhone, narrow Split View). */
export const REGULAR_WIDTH_BREAKPOINT = 700
/** From this width three columns fit: list 340 · conversation · inspector 320. */
export const WIDE_WIDTH_BREAKPOINT = 1100
/**
 * Below this height columns don't fit either, whatever the width (#668): an iPhone in landscape is
 * 320–440 tall, while the shortest iPad window (iPad mini in landscape) is over 700.
 */
export const REGULAR_HEIGHT_BREAKPOINT = 500

/** Columns need width and height: a short window (iPhone in landscape) stays one pane. */
export function getLayoutClass(width: number, height: number): LayoutClass {
  if (width < REGULAR_WIDTH_BREAKPOINT || height < REGULAR_HEIGHT_BREAKPOINT) return 'compact'
  return width >= WIDE_WIDTH_BREAKPOINT ? 'wide' : 'regular'
}

/** One pane or more, from the same rule as `getLayoutClass` (height counts too, despite the name). */
export function getWidthClass(width: number, height: number): WidthClass {
  return getLayoutClass(width, height) === 'compact' ? 'compact' : 'regular'
}

/** Two-column tablets in portrait show the list over the dimmed conversation instead of beside it. */
export function sidebarMode(layout: LayoutClass, portrait: boolean): PaneMode {
  if (layout === 'compact') return 'none'
  return layout === 'regular' && portrait ? 'overlay' : 'inline'
}

/** The inspector is a third column when it fits, a side sheet on two columns, absent on phones. */
export function inspectorMode(layout: LayoutClass): PaneMode {
  return layout === 'wide' ? 'inline' : layout === 'regular' ? 'overlay' : 'none'
}
