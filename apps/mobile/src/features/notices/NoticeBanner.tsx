import { CircleCheck, ClipboardList, MessageCircleQuestionMark, ShieldAlert, X } from 'lucide-react-native'
import type { ComponentType } from 'react'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import Animated, { FadeInUp, FadeOutUp, ReduceMotion } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { makeStyles, radius, space, useTheme } from '@/core/theme'
import { IconButton, Pressable, Text, useAutoDismiss } from '@/ui'
import { openSession } from '../sessions/open-session'
import type { NoticeKind } from './select'
import { useNoticesStore } from './store'

/** How long a notice stays before it goes away on its own. */
export const NOTICE_MS = 6_000
const SLIDE_MS = 220

const ICONS: Record<NoticeKind, ComponentType<{ size?: number; color?: string }>> = {
  finished: CircleCheck,
  permission: ShieldAlert,
  question: MessageCircleQuestionMark,
  plan: ClipboardList,
}

const entering = FadeInUp.duration(SLIDE_MS).reduceMotion(ReduceMotion.System)
const exiting = FadeOutUp.duration(SLIDE_MS).reduceMotion(ReduceMotion.System)

/**
 * The in-app notice (#472): a banner at the top over the detail pane with what happened in another
 * session and that session's title. Tap opens the session; it leaves after `NOTICE_MS` (never while
 * a screen reader runs, which also hears it on iOS: #655) or with Dismiss. Mounted once in the main
 * layout; `useNotices` decides what it shows.
 */
export function NoticeBanner() {
  const notice = useNoticesStore((s) => s.current)
  const dismiss = useNoticesStore((s) => s.dismiss)
  const { t } = useTranslation()
  const { colors } = useTheme()
  const styles = useStyles()
  const insets = useSafeAreaInsets()

  const what = notice ? t(`notices.${notice.kind}`) : ''
  useAutoDismiss(
    notice?.id ?? null,
    NOTICE_MS,
    () => {
      if (notice) dismiss(notice.id)
    },
    notice ? `${what}: ${notice.session}` : undefined,
  )

  if (!notice) return null
  const Icon = ICONS[notice.kind]
  const color = notice.kind === 'finished' ? colors.success : colors.accentText
  const open = () => {
    dismiss(notice.id)
    openSession(notice.sessionId)
  }
  return (
    <Animated.View
      key={notice.id}
      entering={entering}
      exiting={exiting}
      pointerEvents="box-none"
      accessibilityLiveRegion="polite"
      // Inside the safe area on the sides too: an iPhone in landscape (#668).
      style={[
        styles.host,
        { top: insets.top + space.sm, left: insets.left + space.md, right: insets.right + space.md },
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${what} · ${notice.session}`}
        accessibilityHint={t('notices.openHint')}
        onPress={open}
        style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      >
        <Icon size={18} color={color} />
        <View style={styles.text}>
          <Text size="sm" weight="medium" numberOfLines={1}>
            {what}
          </Text>
          <Text size="xs" color="textMuted" numberOfLines={1}>
            {notice.session}
          </Text>
        </View>
        <IconButton icon={X} label={t('notices.dismiss')} onPress={() => dismiss(notice.id)} />
      </Pressable>
    </Animated.View>
  )
}

const useStyles = makeStyles((theme) => ({
  host: { position: 'absolute', alignItems: 'center' },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    width: '100%',
    maxWidth: 520,
    paddingVertical: space.sm,
    paddingLeft: space.md,
    paddingRight: space.xs,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.borderStrong,
    backgroundColor: theme.colors.surfaceRaised,
  },
  pressed: { opacity: 0.85 },
  text: { flex: 1 },
}))
