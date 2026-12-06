import { router, Stack, useIsFocused, useLocalSearchParams } from 'expo-router'
import { ChevronDown, Ellipsis, EllipsisVertical, PanelRight, Radio, Terminal } from 'lucide-react-native'
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Keyboard, Platform, StyleSheet, useWindowDimensions, View } from 'react-native'
import { useConnectionStore, useDaemonClient } from '@/core/connection'
import { showFailure } from '@/core/feedback/status-store'
import { inspectorMode, paneShown, useLayout } from '@/core/layout'
import { usePanesStore } from '@/core/layout/panes-store'
import { makeStyles, radius, space, useLargeText, useTheme } from '@/core/theme'
import { shortPath } from '@/core/utils/time'
import { SmartComposer } from '@/features/autocomplete/SmartComposer'
import { CommandSheet } from '@/features/commands/CommandSheet'
import { appendToDraft } from '@/features/commands/logic'
import { RunCommandContext } from '@/features/commands/run-context'
import { ConversationScreen } from '@/features/conversation/ConversationScreen'
import { setFollow, useFollowStore } from '@/features/conversation/follow-store'
import { HEADER_ACTION_GAP, headerTitleMaxWidth } from '@/features/conversation/header-title'
import { setKeyBarVisible, useKeyBarStore } from '@/features/conversation/key-bar-store'
import { type SessionMenuAction, sessionMenu, sessionSheet } from '@/features/conversation/session-menu'
import { promptErrorMessage, usePrompt } from '@/features/conversation/use-prompt'
import { HandsFreeSession } from '@/features/hands-free/HandsFreeSession'
import { handsFreeSupported } from '@/features/hands-free/native'
import { useHandsFreeStore } from '@/features/hands-free/store'
import { toggleInspector, useInspectorStore } from '@/features/inspector/store'
import { ResumeBanner } from '@/features/lifecycle/ResumeBanner'
import { useLiveFollowStore } from '@/features/live-status/follow-store'
import { useLiveStatusSettings } from '@/features/live-status/settings-store'
import { followSession, unfollowSession } from '@/features/live-status/use-live-follow'
import { CodexPermissionsChip, ModeSelector } from '@/features/mode/ModeSelector'
import { hasSwitchableModes } from '@/features/mode/modes'
import { SessionMuteButton } from '@/features/mute/MuteControls'
import { SessionPermissions } from '@/features/permissions/components/SessionPermissions'
import { providerName } from '@/features/providers/logic'
import { ModelPickerSheet } from '@/features/providers/ModelPickerSheet'
import { QueueCard } from '@/features/queue/components/QueueCard'
import { ScheduleEditorSheet } from '@/features/schedules/ScheduleEditorSheet'
import { useSchedulesStore } from '@/features/schedules/store'
import { openFind, useFindStore } from '@/features/search/find-store'
import { StatusBar } from '@/features/session-status/StatusBar'
import { sessionAgent } from '@/features/sessions/agent'
import { CloseSessionSheet } from '@/features/sessions/components/CloseSessionSheet'
import { SessionSheet } from '@/features/sessions/components/SessionSheet'
import { StateBadge } from '@/features/sessions/components/StateBadge'
import { switchToComputer } from '@/features/sessions/switch-computer'
import { useStableSession } from '@/features/sessions/use-stable-session'
import { useShortcutRequest } from '@/features/shortcuts/use-shortcut-request'
import { SubagentsSheet } from '@/features/subagents/SubagentsSheet'
import { subagentCounts } from '@/features/subagents/sort'
import { TemplatesSheet } from '@/features/templates/TemplatesSheet'
import { AgentBadge, headerActions, IconButton, Pressable, ProfileTag, Text } from '@/ui'

export default function SessionRoute() {
  const { t } = useTranslation()
  const { colors } = useTheme()
  const largeText = useLargeText()
  const styles = useStyles()
  const { id, autofocus, computer } = useLocalSearchParams<{
    id: string
    autofocus?: string
    computer?: string
  }>()
  // Opened from another computer's live status card: switch to it first.
  useEffect(() => {
    void switchToComputer(computer)
  }, [computer])
  // Not re-rendered by status-line or activity ticks; the details read those fresh by id.
  const session = useStableSession(id)
  const profile = useConnectionStore((s) => s.hello?.profiles.find((p) => p.id === session?.profileId))
  const provider = providerName(profile)
  // Absent on daemons without shell commands; `enabled` is the computer's opt-in.
  const commands = useConnectionStore((s) => s.hello?.commands)
  const client = useDaemonClient()
  const prompt = usePrompt(id)
  const controllable = session?.controllable ?? false
  const keyBarVisible = useKeyBarStore((s) => s.visible)
  const following = useFollowStore((s) => s.follow)
  // Live status follow: offered when the daemon can follow and the live status is on.
  const liveFollowed = useLiveFollowStore((s) => s.sessionIds.includes(id))
  const followSupported = useLiveFollowStore((s) => s.supported)
  const liveEnabled = useLiveStatusSettings((s) => s.enabled)
  const liveFollow = followSupported && liveEnabled && session?.state !== 'ended' ? liveFollowed : null
  const [historyOpen, setHistoryOpen] = useState(false)
  // The session sheet (#563): actions and details, from the title, the folder, ⋮ and ⌘⇧O.
  const [sheetOpen, setSheetOpen] = useState(false)
  const [closeOpen, setCloseOpen] = useState(false)
  const [subagentsOpen, setSubagentsOpen] = useState(false)
  const [modelOpen, setModelOpen] = useState(false)
  const [commandOpen, setCommandOpen] = useState(false)
  // A command picked in the conversation (#477) opens the sheet with it filled in.
  const [commandPrefill, setCommandPrefill] = useState<string | null>(null)
  const runFromConversation = useMemo(
    () =>
      commands?.enabled
        ? {
            run: (command: string) => {
              Keyboard.dismiss()
              setCommandPrefill(command)
              setCommandOpen(true)
            },
          }
        : null,
    [commands?.enabled],
  )
  const [templatesOpen, setTemplatesOpen] = useState(false)
  // Scheduled prompts (#432): offered when the daemon keeps them; the sheet targets this session.
  const schedulesSupported = useSchedulesStore((s) => s.supported)
  const [scheduleOpen, setScheduleOpen] = useState(false)
  // Hands-free (#416): the composer becomes the voice bar; only for sessions that take input. It
  // runs for the whole app (#446), so it is on here when this session is the store's.
  const handsFreeSessionId = useHandsFreeStore((s) => s.sessionId)
  const startHandsFree = useHandsFreeStore((s) => s.start)
  const stopHandsFree = useHandsFreeStore((s) => s.stop)
  const handsFree = handsFreeSessionId === id && controllable
  const subagentStats = subagentCounts(session?.subagents ?? [])
  const agent = session ? sessionAgent(session) : null
  // Two-column tablets reach the inspector (terminal, subagents, details) from the header.
  const { layout } = useLayout()
  // The inspector's toggle (#653): a side sheet on two columns, a column that can be hidden on three.
  const inspector = inspectorMode(layout)
  const inspectorShown = paneShown(
    inspector,
    usePanesStore((s) => s.inspectorHidden),
    useInspectorStore((s) => s.open),
  )
  // The title grows with the bar and stops before its actions (mute, terminal, inspector on iPad,
  // more, #651). The bar is as wide as this screen, which is narrower than the window beside the
  // sidebar and the inspector.
  const { width: windowWidth } = useWindowDimensions()
  const [barWidth, setBarWidth] = useState<number | null>(null)
  const titleWidth = { maxWidth: headerTitleMaxWidth(barWidth ?? windowWidth, inspector === 'none' ? 3 : 4) }
  const title = session?.title || t('common.session')
  // A focused composer would keep the keyboard over the sheet's lower rows.
  const openSheet = () => {
    Keyboard.dismiss()
    setSheetOpen(true)
  }
  // ⌘⇧O opens the session sheet of the session on screen (others stay mounted under it on phones).
  useShortcutRequest('sessionMenu', openSheet, useIsFocused())
  const menu = sessionMenu(
    {
      controllable,
      keyBarVisible,
      following,
      subagents: subagentStats,
      provider: provider !== null,
      liveFollow,
      commands: commands !== undefined,
      handsFree: handsFreeSupported() ? handsFree : null,
      schedules: schedulesSupported,
    },
    t,
  )
  const sheet = sessionSheet(
    menu,
    { keyBarVisible, following, liveFollow, handsFree: handsFreeSupported() ? handsFree : null },
    t,
  )
  // `/model <id>` goes through the same path as a typed slash command, delivered now.
  const switchModel = (modelId: string) => {
    setModelOpen(false)
    client
      ?.request({ type: 'session.input', sessionId: id, text: `/model ${modelId}`, mode: 'now' })
      .catch((error: unknown) => showFailure(t('modelPicker.switchFailed'), promptErrorMessage(error, t)))
  }
  const actions: Record<SessionMenuAction, () => void> = {
    terminal: () => router.push({ pathname: '/session/[id]/terminal', params: { id } }),
    changes: () => router.push({ pathname: '/session/[id]/changes', params: { id } }),
    runCommand: () => {
      Keyboard.dismiss()
      setCommandPrefill(null)
      setCommandOpen(true)
    },
    templates: () => {
      Keyboard.dismiss()
      setTemplatesOpen(true)
    },
    schedule: () => {
      Keyboard.dismiss()
      setScheduleOpen(true)
    },
    model: () => {
      Keyboard.dismiss()
      setModelOpen(true)
    },
    subagents: () => {
      Keyboard.dismiss()
      setSubagentsOpen(true)
    },
    toggleKeyBar: () => void setKeyBarVisible(!keyBarVisible),
    toggleHandsFree: () => {
      Keyboard.dismiss()
      if (handsFree) stopHandsFree()
      else startHandsFree(id)
    },
    find: () => {
      // Already open: keeps its query.
      if (!useFindStore.getState().bars[id]) openFind(id)
    },
    history: () => setHistoryOpen(true),
    toggleFollow: () => void setFollow(!following),
    toggleLiveFollow: () => {
      const change = liveFollowed ? unfollowSession(id) : followSession(id)
      change.catch((error: unknown) =>
        showFailure(t('liveFollow.changeFailed'), promptErrorMessage(error, t)),
      )
    },
    close: () => {
      Keyboard.dismiss()
      setCloseOpen(true)
    },
  }

  return (
    <>
      <Stack.Screen
        options={{
          ...headerActions(
            session ? (
              <View style={styles.actions}>
                <SessionMuteButton sessionId={id} />
                <IconButton
                  icon={Terminal}
                  label={t('sessionMenu.terminal')}
                  disabled={!controllable}
                  onPress={actions.terminal}
                />
                {inspector !== 'none' ? (
                  <IconButton
                    icon={PanelRight}
                    label={inspectorShown ? t('tablet.hideInspector') : t('tablet.showInspector')}
                    onPress={() => toggleInspector(inspector)}
                  />
                ) : null}
                {/* More opens the same sheet as the title (#563): ⋯ on iOS, ⋮ on Android (#651). */}
                <View>
                  <IconButton
                    icon={Platform.OS === 'ios' ? Ellipsis : EllipsisVertical}
                    label={
                      subagentStats.running > 0
                        ? t('a11y.moreOptionsRunning', { count: subagentStats.running })
                        : t('sessionMenu.moreOptions')
                    }
                    onPress={openSheet}
                  />
                  {subagentStats.running > 0 ? <View pointerEvents="none" style={styles.dot} /> : null}
                </View>
              </View>
            ) : null,
          ),
          headerTitle: () =>
            session ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('sessionDetails.open', { title })}
                accessibilityHint={t('sessionDetails.openHint')}
                hitSlop={8}
                onPress={openSheet}
                style={({ pressed }) => [styles.titleButton, titleWidth, pressed && styles.pressed]}
              >
                {liveFollow ? (
                  <Radio size={13} color={colors.textMuted} accessibilityLabel={t('liveFollow.following')} />
                ) : null}
                <Text weight="bold" numberOfLines={1} chrome style={styles.titleText}>
                  {title}
                </Text>
                <ChevronDown size={14} color={colors.textMuted} strokeWidth={2} />
              </Pressable>
            ) : (
              <Text weight="bold" numberOfLines={1} chrome style={titleWidth}>
                {title}
              </Text>
            ),
        }}
      />
      {session ? (
        <SessionSheet
          visible={sheetOpen}
          session={session}
          profile={profile}
          cells={sheet.cells}
          close={sheet.close}
          disabledReason={sheet.disabledReason}
          subagentsRunning={subagentStats.running > 0}
          onAction={(action) => actions[action]()}
          onClose={() => setSheetOpen(false)}
        />
      ) : null}
      {session && closeOpen ? (
        <CloseSessionSheet session={session} mode="close" onDone={() => setCloseOpen(false)} />
      ) : null}
      {session ? (
        <SubagentsSheet
          sessionId={id}
          subagents={session.subagents}
          visible={subagentsOpen}
          onClose={() => setSubagentsOpen(false)}
        />
      ) : null}
      {session && commands ? (
        <CommandSheet
          sessionId={id}
          cwd={session.cwd}
          enabled={commands.enabled}
          visible={commandOpen}
          initialCommand={commandPrefill}
          onClose={() => {
            setCommandOpen(false)
            setCommandPrefill(null)
          }}
          onAddToPrompt={(block) => prompt.setText((current) => appendToDraft(current, block))}
        />
      ) : null}
      {session && scheduleOpen ? (
        <ScheduleEditorSheet
          schedule={null}
          preset={{ target: { kind: 'session', sessionId: id } }}
          onClose={() => setScheduleOpen(false)}
        />
      ) : null}
      {session ? (
        <TemplatesSheet
          visible={templatesOpen}
          context={{ branch: session.checkout?.branch ?? null, cwd: session.cwd }}
          currentText={prompt.text}
          onPick={(text) => prompt.setText((current) => appendToDraft(current, text))}
          onClose={() => setTemplatesOpen(false)}
        />
      ) : null}
      {session && provider ? (
        <ModelPickerSheet
          visible={modelOpen}
          profileId={session.profileId}
          selected={null}
          onChoose={switchModel}
          onClose={() => setModelOpen(false)}
        />
      ) : null}
      <View style={styles.screen} onLayout={(event) => setBarWidth(event.nativeEvent.layout.width)}>
        <RunCommandContext.Provider value={runFromConversation}>
          <ConversationScreen
            sessionId={id}
            onKey={prompt.sendKey}
            historyOpen={historyOpen}
            onHistoryClose={() => setHistoryOpen(false)}
            header={
              session ? (
                <>
                  {/* Session details live below the header: on iOS 26+ the bar has no room for them. */}
                  <View style={[styles.info, largeText && styles.infoStacked]}>
                    <View style={[styles.meta, largeText && styles.metaWrap]}>
                      {agent ? <AgentBadge agent={agent} size={18} /> : null}
                      <ProfileTag profile={profile ?? { name: session.profileId, color: '' }} />
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={t('sessionDetails.openFolder', {
                          folder: shortPath(session.cwd),
                        })}
                        accessibilityHint={t('sessionDetails.openHint')}
                        hitSlop={{ top: 12, bottom: 12 }}
                        onPress={openSheet}
                        style={({ pressed }) => [styles.cwd, pressed && styles.pressed]}
                      >
                        <Text size="xs" color="textMuted" numberOfLines={1}>
                          {shortPath(session.cwd)}
                        </Text>
                      </Pressable>
                      <StateBadge state={session.state} />
                    </View>
                    {hasSwitchableModes(agent) ? (
                      <ModeSelector sessionId={id} mode={session.permissionMode} disabled={!controllable} />
                    ) : (
                      <CodexPermissionsChip
                        sessionId={id}
                        profile={session.permissionProfile}
                        policy={session.approvalPolicy}
                        disabled={!controllable}
                      />
                    )}
                  </View>
                  <StatusBar
                    status={session.status}
                    profileId={session.profileId}
                    branch={session.checkout?.branch ?? null}
                    provider={provider}
                    onDetails={openSheet}
                  />
                </>
              ) : null
            }
            footer={
              session ? (
                <>
                  <SessionPermissions
                    sessionId={id}
                    cwd={session.cwd}
                    profileId={session.profileId}
                    onOpenTerminal={controllable ? actions.terminal : undefined}
                  />
                  <QueueCard sessionId={id} />
                  <ResumeBanner session={session} />
                </>
              ) : null
            }
            composer={
              handsFree ? (
                <HandsFreeSession />
              ) : (
                <SmartComposer
                  sessionId={id}
                  prompt={prompt}
                  disabled={!controllable}
                  autoFocus={autofocus === '1'}
                  onTemplates={actions.templates}
                />
              )
            }
          />
        </RunCommandContext.Provider>
      </View>
    </>
  )
}

const useStyles = makeStyles((theme) => ({
  screen: { flex: 1 },
  titleButton: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  titleText: { flexShrink: 1 },
  pressed: { opacity: 0.6 },
  info: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.border,
  },
  meta: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.sm },
  // Large text (#645): the details wrap and the mode selector takes the next line, instead of the
  // badges running under it.
  infoStacked: { flexDirection: 'column', alignItems: 'flex-start' },
  metaWrap: { flexGrow: 0, flexBasis: 'auto', alignSelf: 'stretch', flexWrap: 'wrap' },
  cwd: { flexShrink: 1 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: HEADER_ACTION_GAP },
  // Same dot as on the old More options menu: a subagent is running.
  dot: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 9,
    height: 9,
    borderRadius: radius.pill,
    // Subagents running: neutral, like every running state (#667).
    backgroundColor: theme.colors.text,
    borderWidth: 1.5,
    borderColor: theme.colors.background,
  },
}))
