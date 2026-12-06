import * as Haptics from 'expo-haptics'
import type { ReactNode } from 'react'
import { ActivityIndicator, StyleSheet, View } from 'react-native'
import { type ColorName, radius, space, type TextColorName, type ThemeColors, useTheme } from '@/core/theme'
import { Pressable } from './Pressable'
import { Text } from './Text'

type Variant = 'primary' | 'secondary' | 'danger' | 'success' | 'ghost'

type Paint = ColorName | 'transparent'

const VARIANTS: Record<Variant, { bg: Paint; border: Paint; text: TextColorName }> = {
  primary: { bg: 'accent', border: 'accent', text: 'accentInk' },
  secondary: { bg: 'surfaceRaised', border: 'borderStrong', text: 'text' },
  danger: { bg: 'dangerSoft', border: 'danger', text: 'danger' },
  success: { bg: 'successSoft', border: 'success', text: 'success' },
  ghost: { bg: 'transparent', border: 'transparent', text: 'textMuted' },
}

const paint = (colors: ThemeColors, name: Paint) => (name === 'transparent' ? 'transparent' : colors[name])

export type ButtonProps = {
  label: string
  onPress: () => void
  variant?: Variant
  icon?: ReactNode
  loading?: boolean
  disabled?: boolean
  compact?: boolean
  /** With `compact`: keeps the compact label and padding at the full 44 pt height (decisions, #648). */
  tall?: boolean
  flex?: boolean
  /** Makes it a radio button with this checked state: one choice among options (#647). */
  checked?: boolean
  /** Read instead of `label`, e.g. when the label carries a glyph. */
  accessibilityLabel?: string
}

export function Button({
  label,
  onPress,
  variant = 'secondary',
  icon,
  loading,
  disabled,
  compact,
  tall,
  flex,
  checked,
  accessibilityLabel,
}: ButtonProps) {
  const { colors } = useTheme()
  const v = VARIANTS[variant]
  const inactive = disabled || loading
  return (
    <Pressable
      accessibilityRole={checked === undefined ? 'button' : 'radio'}
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={checked === undefined ? undefined : { checked }}
      disabled={inactive}
      onPress={() => {
        void Haptics.selectionAsync()
        onPress()
      }}
      style={({ pressed }) => [
        styles.base,
        compact && styles.compact,
        tall && styles.tall,
        flex && styles.flex,
        {
          backgroundColor: paint(colors, v.bg),
          borderColor: paint(colors, v.border),
          opacity: inactive ? 0.5 : pressed ? 0.75 : 1,
        },
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={colors[v.text]} />
      ) : (
        <View style={styles.row}>
          {icon}
          <Text size={compact ? 'sm' : 'md'} weight="medium" color={v.text} style={styles.label}>
            {label}
          </Text>
        </View>
      )}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  base: {
    minHeight: 44,
    paddingHorizontal: space.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compact: { minHeight: 34, paddingHorizontal: space.md },
  tall: { minHeight: 44 },
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  // A long label (large text, #645) wraps inside the button instead of overflowing it.
  label: { flexShrink: 1, textAlign: 'center' },
})
