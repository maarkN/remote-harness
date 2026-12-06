import { highContrastColors } from './high-contrast'
import type { Palette, Theme } from './palettes'
import { boldFonts, fonts } from './tokens'

const variants = new Map<string, Theme>()

/**
 * The theme components draw with: `palette` in its high-contrast variant when Increase Contrast is
 * on, with the fonts one weight heavier when Bold Text is on (#646). Each combination is built once
 * and reused, so `makeStyles` keeps its cache and components re-render only when one changes.
 */
export function themeVariant(palette: Palette, highContrast: boolean, boldText: boolean): Theme {
  const key = `${palette.name}:${highContrast}:${boldText}`
  const cached = variants.get(key)
  if (cached) return cached
  const theme: Theme = {
    ...palette,
    colors: highContrast ? highContrastColors(palette.colors) : palette.colors,
    fonts: boldText ? boldFonts : fonts,
    highContrast,
    boldText,
  }
  variants.set(key, theme)
  return theme
}
