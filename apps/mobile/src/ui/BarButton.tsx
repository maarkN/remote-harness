import { ActivityIndicator, type GestureResponderEvent, StyleSheet } from 'react-native'
import { space, useTheme } from '@/core/theme'
import { Pressable } from './Pressable'
import { Text } from './Text'

/**
 * A text button of a top bar (#650): Cancel at the leading edge, the confirm action (`prominent`,
 * bold in the accent color) at the trailing edge, as in the system's sheets and modals. A spinner
 * replaces the label while it works.
 */
export function BarButton({
  label,
  onPress,
  prominent = false,
  disabled = false,
  loading = false,
}: {
  label: string
  /** The event anchors a follow-up action sheet to the button on iPad (`pressAnchor`). */
  onPress: (event: GestureResponderEvent) => void
  prominent?: boolean
  disabled?: boolean
  loading?: boolean
}) {
  const { colors } = useTheme()
  const inactive = disabled || loading
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      hitSlop={8}
      onPress={onPress}
      style={({ pressed }) => [styles.button, { opacity: disabled ? 0.4 : pressed ? 0.6 : 1 }]}
    >
      {loading ? (
        <ActivityIndicator color={colors.accentText} />
      ) : (
        <Text weight={prominent ? 'bold' : 'regular'} color={prominent ? 'accentText' : 'text'} chrome>
          {label}
        </Text>
      )}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  button: { minHeight: 44, minWidth: 44, justifyContent: 'center', paddingHorizontal: space.xs },
})
