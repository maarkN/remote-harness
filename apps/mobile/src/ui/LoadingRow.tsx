import { ActivityIndicator, StyleSheet, View } from 'react-native'
import { space, useTheme } from '@/core/theme'
import { Text } from './Text'

/**
 * Something is loading (#655): a spinner and text that names what ("Loading changes…"), never a
 * bare "loading…" (HIG `progress-indicators.md`). Read as one busy element by screen readers.
 */
export function LoadingRow({ label, center = false }: { label: string; center?: boolean }) {
  const { colors } = useTheme()
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityState={{ busy: true }}
      style={[styles.row, center && styles.center]}
    >
      <ActivityIndicator size="small" color={colors.textMuted} />
      <Text color="textMuted">{label}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  center: { justifyContent: 'center' },
})
