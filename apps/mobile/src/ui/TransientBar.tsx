import { CircleAlert, CircleCheck, Info, X } from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import Animated, { FadeInDown, FadeOutDown, ReduceMotion } from 'react-native-reanimated'
import type { StatusAction, StatusTone } from '@/core/feedback/status-store'
import { makeStyles, radius, space, useTheme } from '@/core/theme'
import { decorative } from './a11y'
import { IconButton } from './IconButton'
import { Pressable } from './Pressable'
import { Text } from './Text'
import { useAutoDismiss } from './use-auto-dismiss'

const FADE_MS = 200

const entering = FadeInDown.duration(FADE_MS).reduceMotion(ReduceMotion.System)
const exiting = FadeOutDown.duration(FADE_MS).reduceMotion(ReduceMotion.System)

const ICONS = { success: CircleCheck, error: CircleAlert, info: Info } as const

/**
 * A short-lived bar at the bottom of its host (#655): how something just went ("Branch pushed ·
 * Open", "Session hidden · Undo"). It leaves after `ms`, once the action is tapped or with Dismiss,
 * and is announced to screen readers; while one runs there is no timer and Dismiss shows instead.
 * Give each occurrence its own `id`: a new one restarts the timer. `inset` keeps room on the right;
 * `sides` keeps a window-wide bar inside the safe area on the sides (#668).
 */
export function TransientBar({
  id,
  message,
  detail,
  tone,
  action,
  ms,
  onDismiss,
  inset,
  sides,
  bottom = space.lg,
}: {
  id: string
  message: string
  /** A second, quieter line under the message. */
  detail?: string
  /** Without a tone the bar shows no icon (an undo bar). */
  tone?: StatusTone
  action?: StatusAction
  ms: number
  onDismiss: () => void
  /** Room kept on the right (a floating button), in points. */
  inset?: number
  /** The safe area on the sides, for a bar over the whole window (a screen already keeps it). */
  sides?: { left: number; right: number }
  /** Distance from the bottom of the host, in points (the safe area for a screen-wide bar). */
  bottom?: number
}) {
  const { t } = useTranslation()
  const { colors } = useTheme()
  const styles = useStyles()
  const announcement = [message, detail, action?.label].filter(Boolean).join('. ')
  const screenReader = useAutoDismiss(id, ms, onDismiss, announcement)
  const Icon = tone ? ICONS[tone] : null
  const iconColor = tone === 'success' ? colors.success : tone === 'error' ? colors.danger : colors.textMuted
  return (
    <Animated.View
      key={id}
      entering={entering}
      exiting={exiting}
      pointerEvents="box-none"
      accessibilityLiveRegion="polite"
      style={[
        styles.host,
        { bottom, left: space.lg + (sides?.left ?? 0), right: (inset || space.lg) + (sides?.right ?? 0) },
      ]}
    >
      <View style={styles.bar}>
        {Icon ? (
          <View {...decorative}>
            <Icon size={18} color={iconColor} />
          </View>
        ) : null}
        <View style={styles.message}>
          <Text size="sm" numberOfLines={2}>
            {message}
          </Text>
          {detail ? (
            <Text size="xs" color="textMuted" numberOfLines={2}>
              {detail}
            </Text>
          ) : null}
        </View>
        {action ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={action.label}
            hitSlop={8}
            onPress={() => {
              action.onPress()
              onDismiss()
            }}
            style={({ pressed }) => [styles.action, pressed && styles.pressed]}
          >
            <Text size="sm" weight="bold" color="accentText">
              {action.label}
            </Text>
          </Pressable>
        ) : null}
        {screenReader ? <IconButton icon={X} label={t('common.dismiss')} onPress={onDismiss} /> : null}
      </View>
    </Animated.View>
  )
}

const useStyles = makeStyles((theme) => ({
  host: { position: 'absolute', alignItems: 'center' },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    width: '100%',
    maxWidth: 520,
    minHeight: 48,
    paddingLeft: space.md,
    paddingRight: space.xs,
    paddingVertical: space.xs,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.borderStrong,
    backgroundColor: theme.colors.surfaceRaised,
  },
  message: { flex: 1, gap: 2 },
  action: { paddingHorizontal: space.md, paddingVertical: space.sm, borderRadius: radius.md },
  pressed: { opacity: 0.6 },
}))
