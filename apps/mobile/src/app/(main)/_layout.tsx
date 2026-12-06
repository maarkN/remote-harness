import { Redirect, router, Stack, usePathname } from 'expo-router'
import { PanelLeft } from 'lucide-react-native'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { StyleSheet, TextInput, View } from 'react-native'
import { useShallow } from 'zustand/react/shallow'
import { useConnectionStore } from '@/core/connection'
import { keys, onKeyCommand, useKeyCommand } from '@/core/keyboard/key-commands'
import { edgeSwipeEnabled, inspectorMode, paneShown, sidebarMode, togglePane, useLayout } from '@/core/layout'
import { setPanesHidden, usePanesStore } from '@/core/layout/panes-store'
import { space, useTheme } from '@/core/theme'
import { useAssistantSessions } from '@/features/assistant/use-assistant-sessions'
import { useQuickActions } from '@/features/assistant/use-quick-actions'
import { ShakeToReport } from '@/features/error-reports/components/ShakeToReport'
import { InspectorPane } from '@/features/inspector/InspectorPane'
import { setInspectorOpen, toggleInspector, useInspectorStore } from '@/features/inspector/store'
import { useLiveFollow } from '@/features/live-status/use-live-follow'
import { useLiveStatus } from '@/features/live-status/use-live-status'
import { NoticeBanner } from '@/features/notices/NoticeBanner'
import { useNotices } from '@/features/notices/use-notices'
import { selectPendingCounts, usePermissionsStore } from '@/features/permissions/store'
import { usePush } from '@/features/push/use-push'
import { extractSessionIdFromPathname } from '@/features/sessions/active-session'
import { ListTitle } from '@/features/sessions/components/ListTitle'
import { SessionListActions } from '@/features/sessions/components/SessionListActions'
import { trackPathname } from '@/features/sessions/open-session'
import { SessionsScreen } from '@/features/sessions/SessionsScreen'
import { KeyboardShortcutsSheet } from '@/features/shortcuts/KeyboardShortcutsSheet'
import { backAction, toggleShortcutsSheet } from '@/features/shortcuts/logic'
import { setShortcutsSheetOpen, useShortcutsStore } from '@/features/shortcuts/store'
import { useKeyCommandTitles } from '@/features/shortcuts/use-key-command-titles'
import { useSessionShortcuts } from '@/features/shortcuts/use-session-shortcuts'
import { useDaemonSync } from '@/features/sync/use-daemon-sync'
import { useWidgets } from '@/features/widgets/use-widgets'
import { headerLeftAction, IconButton, MasterDetailLayout, sheetPresented, stackScreenOptions } from '@/ui'

/**
 * The list is always the bottom of the stack, also when a link (Live Activity, notification) opens
 * a session at start-up: the session then has a back button, and going "home" never stacks the list
 * on top of it.
 */
export const unstable_settings = { anchor: 'index' }

/**
 * ⌘N, ⌘, and ⌘/ (the shortcuts sheet, never over another sheet); Esc leaves a focused field, then goes back (a session to the
 * list, other screens one step); ⌘[ goes back even from a field and from the terminal, which keeps
 * Esc for tmux. Registered first, so sheets and menus mounted later take Esc before it.
 */
function useShellKeyCommands(pathname: string) {
  const pathnameRef = useRef(pathname)
  pathnameRef.current = pathname

  useEffect(() => {
    const cmd = keys.keyModifierCommand
    const back = (key: 'escape' | 'bracket') => () => {
      const focused = TextInput.State.currentlyFocusedInput()
      const action = backAction(pathnameRef.current, key, focused != null)
      if (action === 'blur' && focused) TextInput.State.blurTextInput(focused)
      if (action === 'list') router.dismissTo('/')
      if (action === 'back' && router.canGoBack()) router.back()
    }
    const unsubscribers = [
      onKeyCommand({ input: 'n', modifierFlags: cmd }, () => router.push('/new')),
      onKeyCommand({ input: ',', modifierFlags: cmd }, () => router.push('/settings')),
      onKeyCommand({ input: '/', modifierFlags: cmd }, () =>
        setShortcutsSheetOpen(toggleShortcutsSheet(useShortcutsStore.getState().sheetOpen, sheetPresented())),
      ),
      onKeyCommand({ input: keys.keyInputEscape }, back('escape')),
      onKeyCommand({ input: '[', modifierFlags: cmd }, back('bracket')),
    ]
    return () => {
      for (const unsubscribe of unsubscribers) unsubscribe()
    }
  }, [])
}

/** Everything under (main) requires a paired daemon. */
export default function MainLayout() {
  const { t } = useTranslation()
  const credentials = useConnectionStore((s) => s.credentials)
  useDaemonSync()
  usePush()
  useLiveStatus()
  useLiveFollow()
  useWidgets()
  useAssistantSessions()
  useQuickActions()
  const { layout, portrait } = useLayout()
  const pathname = usePathname()
  const pending = usePermissionsStore(useShallow(selectPendingCounts))
  const theme = useTheme()
  const selectedSessionId = extractSessionIdFromPathname(pathname)
  const sidebar = sidebarMode(layout, portrait)
  const inspector = inspectorMode(layout)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const inspectorOpen = useInspectorStore((s) => s.open)
  // Columns hidden on a wide screen, remembered on the device (#653).
  const sidebarHidden = usePanesStore((s) => s.sidebarHidden)
  const inspectorHidden = usePanesStore((s) => s.inspectorHidden)
  const inspectorWidth = useInspectorStore((s) => s.width)
  useShellKeyCommands(pathname)
  // Translated titles, so iPadOS lists the shortcuts while ⌘ is held (#654).
  useKeyCommandTitles()
  useSessionShortcuts(selectedSessionId, pathname, layout)
  // Events of the other sessions, announced in-app while this one is on screen (#472).
  useNotices(selectedSessionId)
  trackPathname(pathname)

  // Portrait tablets: the list slides over the conversation; it opens on its own while no session
  // is open and closes when one is picked.
  useEffect(() => {
    if (sidebar === 'overlay') setSidebarOpen(pathname === '/')
  }, [sidebar, pathname])

  // The sidebar toggle (#653) sits at the leading edge of the list and a session's conversation at
  // every regular width: it slides the list over the conversation in tablet portrait and hides or
  // shows the column beside it otherwise. It replaces the back button there (Esc and ⌘[ still go
  // back); deeper screens keep theirs. In portrait the swipe from the left edge opens the list
  // instead of going back.
  const overlayEdge = sidebar === 'overlay'
  const sidebarShown = paneShown(sidebar, sidebarHidden, sidebarOpen)
  const toggleSidebar = () => {
    const next = togglePane(sidebar, { hidden: sidebarHidden, open: sidebarOpen })
    if (next.open !== sidebarOpen) setSidebarOpen(next.open)
    if (next.hidden !== sidebarHidden) setPanesHidden({ sidebarHidden: next.hidden })
  }
  const sidebarButton =
    sidebar === 'none'
      ? {}
      : headerLeftAction(
          <IconButton
            icon={PanelLeft}
            label={sidebarShown ? t('tablet.hideSidebar') : t('tablet.sidebar')}
            onPress={toggleSidebar}
          />,
        )
  // ⌃⌘S toggles the list, ⌥⌘I the inspector (no Option on Android, so no inspector shortcut there).
  const controlCmd = keys.keyModifierControlCommand as number | undefined
  const optionCmd = keys.keyModifierOptionCommand as number | undefined
  useKeyCommand(
    { input: 's', modifierFlags: controlCmd ?? 0 },
    toggleSidebar,
    sidebar !== 'none' && !!controlCmd,
  )
  useKeyCommand(
    { input: 'i', modifierFlags: optionCmd ?? 0 },
    () => toggleInspector(inspector),
    inspector !== 'none' && !!optionCmd,
  )

  // Not paired: straight to pairing, in the phone's language (no step before it, #656). Screenshot
  // builds land there too, and the pairing screen opens the demo by itself.
  if (!credentials) return <Redirect href="/pair" />

  const sidebarContent = (
    <>
      <View style={styles.sidebarHeader}>
        <ListTitle />
        <SessionListActions />
      </View>
      {/* A hidden column (#653) keeps its state but leaves the arrow keys alone. */}
      <SessionsScreen
        pendingBySession={pending}
        selectedSessionId={selectedSessionId}
        interactive={sidebar !== 'inline' || !sidebarHidden}
      />
    </>
  )
  return (
    <MasterDetailLayout
      sidebar={sidebar === 'none' ? null : sidebarContent}
      sidebarMode={sidebar}
      sidebarHidden={sidebar === 'inline' && sidebarHidden}
      sidebarOpen={sidebarOpen}
      sidebarEdgeSwipe={edgeSwipeEnabled(sidebar, sidebarOpen, pathname)}
      onOpenSidebar={() => setSidebarOpen(true)}
      onCloseSidebar={() => setSidebarOpen(false)}
      inspector={
        inspector !== 'none' && selectedSessionId ? (
          <InspectorPane sessionId={selectedSessionId} mode={inspector} />
        ) : null
      }
      inspectorMode={inspector}
      inspectorOpen={paneShown(inspector, inspectorHidden, inspectorOpen)}
      inspectorWidth={inspectorWidth}
      onCloseInspector={() => setInspectorOpen(false)}
    >
      <Stack screenOptions={stackScreenOptions(theme)}>
        <Stack.Screen
          name="index"
          // The list is the root: never a back button there.
          options={{
            headerTitle: () => <ListTitle />,
            headerBackVisible: false,
            gestureEnabled: !overlayEdge,
            ...sidebarButton,
          }}
        />
        <Stack.Screen name="settings/index" options={{ title: t('nav.settings') }} />
        <Stack.Screen name="settings/computer" options={{ title: t('settings.sections.computer') }} />
        <Stack.Screen name="settings/devices" options={{ title: t('settings.sections.devices') }} />
        <Stack.Screen name="settings/appearance" options={{ title: t('settings.sections.appearance') }} />
        <Stack.Screen name="settings/profiles" options={{ title: t('settings.sections.profiles') }} />
        <Stack.Screen name="settings/sessions" options={{ title: t('settings.sections.sessions') }} />
        <Stack.Screen
          name="settings/notifications"
          options={{ title: t('settings.sections.notifications') }}
        />
        <Stack.Screen name="settings/voice" options={{ title: t('settings.sections.voice') }} />
        <Stack.Screen name="settings/app" options={{ title: t('settings.sections.app') }} />
        {/* New session has its own stack inside the modal (its pickers are pushed there, #649). */}
        <Stack.Screen name="new" options={{ presentation: 'modal', headerShown: false }} />
        <Stack.Screen name="report" options={{ title: t('errorReports.problem.title') }} />
        <Stack.Screen name="permissions" options={{ title: t('systemPermissions.title') }} />
        <Stack.Screen name="permission-rules" options={{ title: t('permissionRules.title') }} />
        <Stack.Screen name="permission-activity" options={{ title: t('approvals.title') }} />
        <Stack.Screen name="templates" options={{ title: t('templates.title') }} />
        <Stack.Screen name="schedules" options={{ title: t('schedules.title') }} />
        <Stack.Screen name="assistant/[action]" options={{ title: t('assistantLink.title') }} />
        <Stack.Screen
          name="session/[id]/index"
          options={{ title: '', gestureEnabled: !overlayEdge, ...sidebarButton }}
        />
        <Stack.Screen name="session/[id]/terminal" options={{ title: t('nav.terminal') }} />
        <Stack.Screen name="session/[id]/changes" options={{ title: t('nav.changes') }} />
        <Stack.Screen name="session/[id]/agent/[agentId]" options={{ title: t('nav.subagent') }} />
      </Stack>
      <NoticeBanner />
      <KeyboardShortcutsSheet />
      <ShakeToReport />
    </MasterDetailLayout>
  )
}

const styles = StyleSheet.create({
  sidebarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space.lg,
    paddingTop: space.lg,
    paddingBottom: space.sm,
  },
})
