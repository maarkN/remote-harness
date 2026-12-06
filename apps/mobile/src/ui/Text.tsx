import { Text as RNText, type TextProps as RNTextProps, StyleSheet } from 'react-native'
import {
  CHROME_MAX_FONT_SCALE,
  fontSize,
  lineLimit,
  type TextColorName,
  useLargeText,
  useTheme,
} from '@/core/theme'

export type TextProps = RNTextProps & {
  size?: keyof typeof fontSize
  color?: TextColorName
  weight?: 'regular' | 'medium' | 'bold'
  /**
   * Chrome (navigation bar titles, toolbars, keys): grows with the system text size up to 150 % and
   * keeps its line limit, so a fixed-height bar never clips it (#645).
   */
  chrome?: boolean
  /** Keeps `numberOfLines` in large text mode (a placeholder drawn over a one-line field). */
  fixedLines?: boolean
}

/**
 * Monospace text with theme defaults: one weight heavier with Bold Text on (#646). In large text mode
 * a line limit allows twice as many lines, so titles wrap instead of being cut (#645).
 */
export function Text({
  size = 'md',
  color = 'text',
  weight = 'regular',
  chrome = false,
  fixedLines = false,
  numberOfLines,
  maxFontSizeMultiplier,
  style,
  ...rest
}: TextProps) {
  const { colors, fonts } = useTheme()
  const largeText = useLargeText()
  return (
    <RNText
      {...rest}
      numberOfLines={chrome || fixedLines ? numberOfLines : lineLimit(numberOfLines, largeText)}
      maxFontSizeMultiplier={chrome ? CHROME_MAX_FONT_SCALE : maxFontSizeMultiplier}
      style={[
        styles.base,
        { fontSize: fontSize[size], color: colors[color], fontFamily: fonts[weight] },
        style,
      ]}
    />
  )
}

const styles = StyleSheet.create({ base: { includeFontPadding: false } })
