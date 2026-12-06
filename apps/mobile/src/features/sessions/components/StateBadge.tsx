import type { SessionState } from '@remote-harness/protocol'
import { CheckCheck, FolderCheck, LoaderCircle } from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { StyleSheet, View } from 'react-native'
import { type ColorName, radius, space, type TextColorName, useTheme } from '@/core/theme'
import { HourglassClock, Spinning, Text } from '@/ui'

type Look = { fill: ColorName | null; outline: ColorName | null; text: TextColorName; icon: ColorName }

/**
 * Each state with its own symbol and label, so none relies on color (#667, ADR-0010): the accent
 * marks only a session that waits for the user; running is neutral and moves.
 */
export const STATE_LOOKS: Record<SessionState, Look> = {
  waiting: { fill: 'accentSoft', outline: null, text: 'accentText', icon: 'accentText' },
  running: { fill: 'surfaceRaised', outline: 'border', text: 'textMuted', icon: 'text' },
  idle: { fill: 'successSoft', outline: null, text: 'success', icon: 'success' },
  ended: { fill: null, outline: 'borderStrong', text: 'textMuted', icon: 'textMuted' },
}

const ICON_SIZE = 13

export function StateBadge({ state }: { state: SessionState }) {
  const { t } = useTranslation()
  const { colors } = useTheme()
  const look = STATE_LOOKS[state]
  const color = colors[look.icon]
  const icon =
    state === 'waiting' ? (
      <HourglassClock size={ICON_SIZE} color={color} strokeWidth={2.25} />
    ) : state === 'running' ? (
      <Spinning>
        <LoaderCircle size={ICON_SIZE} color={color} strokeWidth={2.25} />
      </Spinning>
    ) : state === 'idle' ? (
      <CheckCheck size={ICON_SIZE} color={color} strokeWidth={2.25} />
    ) : (
      <FolderCheck size={ICON_SIZE} color={color} strokeWidth={2.25} />
    )
  return (
    <View
      style={[
        styles.base,
        { backgroundColor: look.fill ? colors[look.fill] : 'transparent' },
        look.outline
          ? { borderColor: colors[look.outline], borderWidth: StyleSheet.hairlineWidth * 2 }
          : null,
      ]}
    >
      <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        {icon}
      </View>
      <Text size="xs" weight="medium" color={look.text}>
        {t(`sessions.states.${state}`)}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    paddingLeft: 6,
    paddingRight: space.sm,
    paddingVertical: space.xxs,
    borderRadius: radius.pill,
    alignSelf: 'flex-start',
  },
})
