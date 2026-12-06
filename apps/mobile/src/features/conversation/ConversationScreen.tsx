import type { Key } from '@remote-harness/protocol'
import { FlashList, type FlashListRef } from '@shopify/flash-list'
import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  useWindowDimensions,
  View,
} from 'react-native'
import { useDaemonClient } from '@/core/connection'
import { errorMessage } from '@/core/connection/error-message'
import type { TFunction } from '@/core/i18n/create'
import { keyboardBehavior, keyboardOffset } from '@/core/platform/platform'
import { makeStyles, maxContentWidth, radius, space, useLargeText, useTheme } from '@/core/theme'
import { useStableCallback } from '@/core/utils/use-stable-callback'
import { DemoBanner } from '@/features/demo/components/DemoBanner'
import { ConnectionBanner, LoadingRow, Screen, Text } from '@/ui'
import { TranscriptImagesContext } from '../images/use-transcript-image'
import { useConversationBench } from '../performance/use-conversation-bench'
import { FindBar } from '../search/components/FindBar'
import { closeFind, setFindQuery, setOutlined, useFindStore } from '../search/find-store'
import type { SearchHit } from '../search/hits'
import { useFindInConversation } from '../search/use-find-in-conversation'
import { sessionAgent } from '../sessions/agent'
import { useSessionsStore } from '../sessions/store'
import { WorkflowCard } from '../workflows/WorkflowCard'
import { ConversationAgent } from './agent-context'
import { KeyBar } from './components/KeyBar'
import { LinkSheet } from './components/LinkSheet'
import {
  AssistantMessage,
  CompactSummary,
  SystemLine,
  TaggedEntry,
  TaskNotification,
  ThinkingBlock,
  UnknownEntry,
  UserMessage,
} from './components/Messages'
import { OfflineCopyNotice } from './components/OfflineCopyNotice'
import { PromptHistorySheet } from './components/PromptHistorySheet'
import { ToolCallCard } from './components/ToolCallCard'
import { type EmptyConversation, emptyConversation } from './empty-state'
import { useFollowStore } from './follow-store'
import { useKeyBarStore } from './key-bar-store'
import { useKeyboardToolbarStore } from './keyboard-toolbar-store'
import type { PromptHistoryItem } from './prompt-history'
import { ConversationSession } from './session-context'
import {
  loadOlder,
  loadUntil,
  selectStream,
  streamKey,
  streamReady,
  subscribeTranscript,
  useTranscriptStore,
} from './store'
import { type TimelineItem, timelineKeyOf } from './timeline'
import { useFollowScroll } from './use-follow-scroll'

function renderItem({ item }: { item: TimelineItem }) {
  switch (item.type) {
    case 'user':
      return <UserMessage text={item.text} images={item.images} />
    case 'assistant':
      return <AssistantMessage text={item.text} />
    case 'thinking':
      return <ThinkingBlock text={item.text} />
    case 'tool':
      return <ToolCallCard use={item.use} result={item.result} />
    case 'workflow':
      return <WorkflowCard item={item} />
    case 'system':
      if (item.subtype === 'task_notification')
        return <TaskNotification text={item.text} status={item.status} note={item.note} />
      if (item.subtype === 'tagged' && item.tag) return <TaggedEntry tag={item.tag} text={item.text} />
      if (item.subtype === 'compact_summary') return <CompactSummary text={item.text} />
      return (
        <SystemLine
          text={item.text}
          subtype={item.subtype}
          durationMs={item.durationMs}
          trigger={item.trigger}
        />
      )
    case 'unknown':
      return <UnknownEntry raw={item.raw} />
  }
}

/** The text of an empty conversation: its error or the empty state (#554); loading has a spinner. */
function emptyText(state: Exclude<EmptyConversation, 'loading'>, error: unknown, t: TFunction): string {
  switch (state) {
    case 'error':
      return errorMessage(error, t)
    case 'firstPrompt':
      return t('conversation.emptyFirstPrompt')
    case 'noMessages':
      return t('conversation.emptyNoMessages')
  }
}

type Props = {
  sessionId: string
  agentId?: string
  /** Prompt composer (omitted for read-only views like subagents). */
  composer?: ReactNode
  /** Rendered between the list and the composer (permission cards). */
  footer?: ReactNode
  /** Rendered above the list (subagents strip). */
  header?: ReactNode
  onKey?: (key: Key) => void
  /** Shows the prompt history sheet (opened from the session options menu). */
  historyOpen?: boolean
  onHistoryClose?: () => void
}

export function ConversationScreen({
  sessionId,
  agentId,
  composer,
  footer,
  header,
  onKey,
  historyOpen = false,
  onHistoryClose,
}: Props) {
  const { t } = useTranslation()
  const { colors } = useTheme()
  // Large text (#645): the session details above and the permission cards and banners below scroll
  // in a share of the window each, so the conversation and the composer stay on screen.
  const largeText = useLargeText()
  const { height: windowHeight } = useWindowDimensions()
  const styles = useStyles()
  const client = useDaemonClient()
  // Subagents share their parent's agent; the color of assistant entries comes from it.
  const agent = useSessionsStore((s) => {
    const session = s.sessions[sessionId]
    return session ? sessionAgent(session) : null
  })
  const key = streamKey(sessionId, agentId)
  const stream = useTranscriptStore(selectStream(key))
  const controllable = useSessionsStore((s) => s.sessions[sessionId]?.controllable ?? false)
  // While the keyboard toolbar shows the same keys, the bar under the conversation steps aside.
  const keyBarShown = useKeyBarStore((s) => s.visible)
  const keyBarHidden = useKeyboardToolbarStore((s) => s.keyBarHiddenBy !== null)
  const keyBarVisible = keyBarShown && !keyBarHidden
  // Built in the store as entries arrive: new entries add items, the others keep their objects.
  const items = stream.timeline.items
  const empty = emptyConversation(stream, composer != null && controllable)
  // Where the conversation starts in the window (under the header, the banner, the session header):
  // the keyboard offset, so the composer and its toolbar sit right above the keyboard.
  const anchor = useRef<View>(null)
  const [windowY, setWindowY] = useState<number | null>(null)
  const follow = useFollowStore((s) => s.follow)
  const listRef = useRef<FlashListRef<TimelineItem>>(null)
  const imageSource = useMemo(() => ({ sessionId, agentId }), [sessionId, agentId])
  const { unseen, scrollProps, jumpToEnd, leaveEnd } = useFollowScroll({
    listRef,
    itemCount: items.length,
    lastKey: items[items.length - 1]?.key ?? null,
    streamKey: key,
    follow,
  })
  const bench = useConversationBench(key, stream.entries.length)

  // Find in conversation (#372), in the main conversation only (not a subagent's).
  const findBar = useFindStore((s) => (agentId ? null : (s.bars[sessionId] ?? null)))
  const outlined = useFindStore((s) => (agentId ? null : (s.outlined[sessionId] ?? null)))
  // The item to scroll to once the list has it (a jump may have just loaded older pages).
  const [scrollTarget, setScrollTarget] = useState<string | null>(null)
  const revealRun = useRef(0)
  const showMatch = useStableCallback((hit: SearchHit) => {
    const run = ++revealRun.current
    // Without a computer only what is loaded can be shown, once the first page is in.
    const reached = client ? loadUntil(client, sessionId, hit.cursor) : streamReady(key)
    void reached.then(() => {
      // A later move won while older pages were loading.
      if (run !== revealRun.current) return
      const { items: loaded } = selectStream(key)(useTranscriptStore.getState()).timeline
      const itemKey = timelineKeyOf(loaded, hit.key)
      setOutlined(sessionId, itemKey)
      if (itemKey) setScrollTarget(itemKey)
    })
  })
  const find = useFindInConversation(sessionId, findBar, showMatch)
  const scrollToMatch = useStableCallback((item: TimelineItem) => {
    // Leaving the end: content arriving during the animation must not pull the list back.
    leaveEnd()
    // A frame later, so the list has laid out the older pages a jump may have just added.
    requestAnimationFrame(() => listRef.current?.scrollToItem({ item, animated: true, viewPosition: 0.3 }))
  })
  // Once per target, as soon as the list has the item (live entries keep changing `items`).
  useEffect(() => {
    if (!scrollTarget) return
    const item = items.find((i) => i.key === scrollTarget)
    if (!item) return
    setScrollTarget(null)
    scrollToMatch(item)
  }, [scrollTarget, items, scrollToMatch])
  // The find bar lives while its conversation is on screen.
  useEffect(() => {
    if (agentId) return
    return () => closeFind(sessionId)
  }, [sessionId, agentId])
  // Only the current match's item gets the outline: the visible items re-render when it moves.
  const renderRow = useCallback(
    ({ item }: { item: TimelineItem }) =>
      item.key === outlined ? (
        <View style={styles.outlined}>{renderItem({ item })}</View>
      ) : (
        renderItem({ item })
      ),
    [outlined, styles.outlined],
  )

  useEffect(() => {
    if (!client) return
    return subscribeTranscript(client, sessionId, agentId)
  }, [client, sessionId, agentId])

  const loadEarlier = () => {
    if (client) void loadOlder(client, sessionId, agentId).catch(() => undefined)
  }

  const jumpToPrompt = (prompt: PromptHistoryItem) => {
    onHistoryClose?.()
    const item = items.find((i) => i.key === prompt.key)
    if (!item) return
    // Leaving the end: content arriving during the animation must not pull the list back.
    leaveEnd()
    listRef.current?.scrollToItem({ item, animated: true, viewPosition: 0 })
  }

  return (
    <ConversationSession.Provider value={sessionId}>
      <TranscriptImagesContext.Provider value={imageSource}>
        <ConversationAgent.Provider value={agent}>
          <Screen>
            <ConnectionBanner />
            <DemoBanner />
            {largeText && header ? (
              <ScrollView
                style={[styles.region, { maxHeight: windowHeight * LARGE_TEXT_HEADER_SHARE }]}
                nestedScrollEnabled
              >
                {header}
              </ScrollView>
            ) : (
              header
            )}
            <OfflineCopyNotice hasEntries={stream.entries.length > 0} />
            {findBar ? (
              <FindBar
                value={findBar.query}
                onChange={(text) => setFindQuery(sessionId, text)}
                query={find.query}
                state={find}
                onOlder={find.older}
                onNewer={find.newer}
                onClose={() => closeFind(sessionId)}
                autoFocus={findBar.target === null}
              />
            ) : null}
            <View
              ref={anchor}
              style={styles.flex}
              onLayout={() => anchor.current?.measureInWindow((_x, y) => setWindowY(y))}
            >
              <KeyboardAvoidingView
                behavior={keyboardBehavior(Platform.OS)}
                keyboardVerticalOffset={keyboardOffset(windowY)}
                style={styles.flex}
              >
                <View style={styles.flex}>
                  <FlashList
                    ref={listRef}
                    data={items}
                    keyExtractor={(item) => item.key}
                    getItemType={(item) => item.type}
                    renderItem={renderRow}
                    extraData={outlined}
                    // Anchoring stays on (older pages do not move the viewport); following the end is done
                    // here instead of FlashList's autoscroll, whose sticky "near the bottom" flag could pull
                    // the user back while they start scrolling up (#38).
                    maintainVisibleContentPosition={{ startRenderingFromBottom: true }}
                    onStartReached={loadEarlier}
                    onStartReachedThreshold={0.5}
                    {...scrollProps}
                    onLoad={bench.onDrawn}
                    onContentSizeChange={(width, height) => {
                      scrollProps.onContentSizeChange(width, height)
                      bench.onDrawn()
                    }}
                    onScroll={(event) => {
                      scrollProps.onScroll(event)
                      bench.onScroll()
                    }}
                    // Fixed header: swapping it for the spinner would shift the content (anchoring ignores it).
                    ListHeaderComponent={<View style={styles.top} />}
                    ListEmptyComponent={
                      empty === 'loading' ? (
                        <View style={styles.loading}>
                          <LoadingRow center label={t('conversation.loading')} />
                        </View>
                      ) : (
                        <Text color="textMuted" style={styles.empty}>
                          {emptyText(empty, stream.error, t)}
                        </Text>
                      )
                    }
                    contentContainerStyle={styles.content}
                  />
                  {stream.loadingOlder ? (
                    <ActivityIndicator color={colors.accentText} style={styles.loader} />
                  ) : null}
                  {unseen ? (
                    <Pressable accessibilityRole="button" onPress={jumpToEnd} style={styles.unseen}>
                      <Text size="xs" weight="bold" color="accentInk">
                        {t('conversation.newMessages')}
                      </Text>
                    </Pressable>
                  ) : null}
                </View>
                {largeText && footer ? (
                  <ScrollView
                    style={[styles.region, { maxHeight: windowHeight * LARGE_TEXT_FOOTER_SHARE }]}
                    nestedScrollEnabled
                    keyboardShouldPersistTaps="handled"
                  >
                    {footer}
                  </ScrollView>
                ) : (
                  footer
                )}
                {onKey && keyBarVisible ? <KeyBar onKey={onKey} disabled={!controllable} /> : null}
                {composer}
              </KeyboardAvoidingView>
            </View>
            {onHistoryClose ? (
              <PromptHistorySheet
                visible={historyOpen}
                stream={stream}
                onPick={jumpToPrompt}
                onLoadEarlier={loadEarlier}
                onClose={onHistoryClose}
              />
            ) : null}
            {Platform.OS === 'ios' ? null : <LinkSheet />}
          </Screen>
        </ConversationAgent.Provider>
      </TranscriptImagesContext.Provider>
    </ConversationSession.Provider>
  )
}

/** In large text mode, the session details above the conversation take at most this share. */
const LARGE_TEXT_HEADER_SHARE = 0.25
/** In large text mode, the footer (permission cards, queue, banners) takes at most this share. */
const LARGE_TEXT_FOOTER_SHARE = 0.4

const useStyles = makeStyles((theme) => ({
  // A ScrollView grows by default; these only take their content's height, up to their maximum.
  region: { flexGrow: 0 },
  flex: { flex: 1 },
  // In wide panes (iPad) the content is centered in a column; in narrow panes `maxWidth` is never
  // reached and the column takes up 100% of the width, same as before.
  content: { paddingBottom: space.lg, width: '100%', maxWidth: maxContentWidth, alignSelf: 'center' },
  loader: { position: 'absolute', top: space.sm, alignSelf: 'center', pointerEvents: 'none' },
  top: { height: space.sm },
  // The current match of find in conversation.
  outlined: {
    marginHorizontal: space.xs,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: theme.colors.accent,
    backgroundColor: theme.colors.accentSoft,
  },
  empty: { padding: space.xl, textAlign: 'center' },
  loading: { padding: space.xl },
  unseen: {
    position: 'absolute',
    bottom: space.md,
    alignSelf: 'center',
    backgroundColor: theme.colors.accent,
    paddingHorizontal: space.md,
    paddingVertical: space.xs,
    borderRadius: radius.pill,
  },
}))
