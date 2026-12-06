import type { ReactNode } from 'react'
import { StyleSheet, View, type ViewStyle } from 'react-native'
import { type Edge, SafeAreaView } from 'react-native-safe-area-context'
import { useTheme } from '@/core/theme'

/**
 * A screen's body inside the safe area. `edges` picks the top and bottom; the sides are always kept
 * (#668): an iPhone in landscape has the sensor housing there, iPhone Duo its side controls. The inset
 * is the view's own, so a screen in the detail column or under the sidebar's own `SafeAreaView` gets
 * no extra padding.
 */
export function Screen({
  children,
  edges = ['bottom'],
  style,
}: {
  children: ReactNode
  edges?: Edge[]
  style?: ViewStyle
}) {
  const { colors } = useTheme()
  return (
    <SafeAreaView edges={withSides(edges)} style={[styles.safe, { backgroundColor: colors.background }]}>
      <View style={[styles.body, style]}>{children}</View>
    </SafeAreaView>
  )
}

function withSides(edges: Edge[]): Edge[] {
  return [...new Set<Edge>([...edges, 'left', 'right'])]
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  body: { flex: 1 },
})
