import { createContext, type ReactNode, useContext } from 'react'
import { useTranslation } from 'react-i18next'
import { StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import type { PaneMode } from '@/core/layout'
import { useTheme } from '@/core/theme'
import { OverlaySidebar, SIDEBAR_WIDTH } from './OverlaySidebar'
import { noPointer, Pressable } from './Pressable'

export { SIDEBAR_WIDTH }

const DetailCoveredContext = createContext(0)

/**
 * How much of the detail pane's leading edge the session list covers: its width while it slides over
 * the conversation (tablet portrait), else 0. Content that stays put under it, such as the empty
 * pane's hint, starts after it instead of behind it.
 */
export function useDetailCoveredWidth(): number {
  return useContext(DetailCoveredContext)
}

/**
 * Columns of the shell: the session list (inline beside the detail, or sliding over it in tablet
 * portrait, also opened by a swipe from the left edge), the detail navigator in `children`, and the inspector (a third column when it fits, a
 * side sheet on two columns). The sidebar slot stays in the same place in the tree, so the
 * navigator never unmounts when crossing a breakpoint. The detail pane does not need `SafeAreaView`
 * here: its own `Stack` (native header) and screens (`Screen`) already handle the safe area.
 */
export function MasterDetailLayout({
  sidebar,
  sidebarMode,
  sidebarHidden = false,
  sidebarOpen = false,
  sidebarEdgeSwipe = false,
  onOpenSidebar,
  onCloseSidebar,
  inspector,
  inspectorMode = 'none',
  inspectorOpen = false,
  inspectorWidth = 320,
  onCloseInspector,
  children,
}: {
  sidebar: ReactNode | null
  sidebarMode: PaneMode
  /**
   * The inline column is hidden (#653). It stays mounted (out of the layout), so the list keeps its
   * search, filters and scroll position for when it comes back.
   */
  sidebarHidden?: boolean
  sidebarOpen?: boolean
  /** The overlay sidebar opens with a swipe from the left edge (see `edgeSwipeEnabled`). */
  sidebarEdgeSwipe?: boolean
  onOpenSidebar?: () => void
  onCloseSidebar?: () => void
  inspector?: ReactNode | null
  inspectorMode?: PaneMode
  /** The inspector shows: the side sheet is open, or the third column is not hidden (#653). */
  inspectorOpen?: boolean
  inspectorWidth?: number
  onCloseInspector?: () => void
  children: ReactNode
}) {
  const { t } = useTranslation()
  const { colors } = useTheme()
  const showInlineSidebar = sidebarMode === 'inline' && sidebar
  const showOverlaySidebar = sidebarMode === 'overlay' && sidebar
  const showInlineInspector = inspectorMode === 'inline' && inspector && inspectorOpen
  const showOverlayInspector = inspectorMode === 'overlay' && inspector && inspectorOpen
  return (
    <View style={styles.row}>
      {showInlineSidebar ? (
        <SafeAreaView
          edges={['top', 'left']}
          style={[styles.sidebar, { borderRightColor: colors.border }, sidebarHidden && styles.hidden]}
          accessibilityElementsHidden={sidebarHidden}
          importantForAccessibility={sidebarHidden ? 'no-hide-descendants' : 'auto'}
        >
          {sidebar}
        </SafeAreaView>
      ) : null}
      <View style={styles.detail}>
        <DetailCoveredContext.Provider value={showOverlaySidebar && sidebarOpen ? SIDEBAR_WIDTH : 0}>
          {children}
        </DetailCoveredContext.Provider>
      </View>
      {showInlineInspector ? (
        <SafeAreaView
          edges={['top', 'right']}
          style={[styles.inspector, { width: inspectorWidth, borderLeftColor: colors.border }]}
        >
          {inspector}
        </SafeAreaView>
      ) : null}
      {showOverlaySidebar ? (
        <OverlaySidebar
          open={sidebarOpen}
          edgeSwipe={sidebarEdgeSwipe}
          onOpen={() => onOpenSidebar?.()}
          onClose={() => onCloseSidebar?.()}
        >
          {sidebar}
        </OverlaySidebar>
      ) : null}
      {showOverlayInspector ? (
        <>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('a11y.hideInspector')}
            onPress={onCloseInspector}
            style={[styles.backdrop, { backgroundColor: colors.backdrop }, noPointer]}
          />
          <SafeAreaView
            edges={['top', 'right', 'bottom']}
            style={[
              styles.overlayRight,
              { width: inspectorWidth, backgroundColor: colors.background, borderLeftColor: colors.border },
            ]}
          >
            {inspector}
          </SafeAreaView>
        </>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flex: 1, flexDirection: 'row' },
  sidebar: { width: SIDEBAR_WIDTH, borderRightWidth: 1 },
  detail: { flex: 1 },
  hidden: { display: 'none' },
  inspector: { borderLeftWidth: 1 },
  backdrop: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  overlayRight: { position: 'absolute', top: 0, bottom: 0, right: 0, borderLeftWidth: 1 },
})
