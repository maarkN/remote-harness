/** Non-color design tokens (type, spacing, radii). Colors live in `palettes.ts`, per theme. */

/** The font family of each weight the app draws text in. */
export type FontFamilies = { regular: string; medium: string; bold: string; italic: string }

/**
 * JetBrains Mono at the system's text weight. Components read the theme's `fonts` (`useTheme()`,
 * `makeStyles`), which switch to `boldFonts` when Bold Text is on; only the theme module uses these.
 */
export const fonts: FontFamilies = {
  regular: 'JetBrainsMono_400Regular',
  medium: 'JetBrainsMono_500Medium',
  bold: 'JetBrainsMono_700Bold',
  italic: 'JetBrainsMono_400Regular_Italic',
}

/** One weight heavier for every style, as system fonts do with Bold Text on (#646). */
export const boldFonts: FontFamilies = {
  regular: 'JetBrainsMono_500Medium',
  medium: 'JetBrainsMono_700Bold',
  bold: 'JetBrainsMono_800ExtraBold',
  italic: 'JetBrainsMono_500Medium_Italic',
}

/**
 * Type scale (pt at the default text size; Dynamic Type scales it). Body, conversation and composer
 * use `md`: JetBrains Mono is wider than SF, so 16 pt reads close to iOS's 17 pt body (#645).
 */
export const fontSize = { xs: 12, sm: 13, md: 16, lg: 18, xl: 22, xxl: 28 } as const

export const space = { xxs: 2, xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const

export const radius = { sm: 4, md: 8, lg: 12, pill: 999 } as const

/** Max width of conversation content (text, diffs, tool calls) in wide detail panes (iPad). */
export const maxContentWidth = 760
