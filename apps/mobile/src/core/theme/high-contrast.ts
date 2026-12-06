import { composite, readableOn, textBackgrounds } from './contrast'
import type { ColorName, ThemeColors } from './palettes'

/**
 * The high-contrast variant of a palette (#646), for Increase Contrast (iOS) and High contrast text
 * (Android): same surfaces and accent fill, with text, status colors and borders pushed away from the
 * surfaces (same hue, darker on light themes and lighter on dark ones) until they reach these ratios.
 */
export const HIGH_CONTRAST_TEXT = 7
/** Icons, chevrons and separators (`textDim`). */
export const HIGH_CONTRAST_DECORATIVE = 4.5
/** `border`, and `borderStrong` above it. */
export const HIGH_CONTRAST_BORDER = 3
export const HIGH_CONTRAST_BORDER_STRONG = 4.5

/** Each status color with its soft fill (badges, banners, Allow/Deny) and the diff tint it feeds. */
const STATUS: { color: ColorName; soft: ColorName; tint?: ColorName }[] = [
  { color: 'accentText', soft: 'accentSoft' },
  { color: 'success', soft: 'successSoft', tint: 'diffAdd' },
  { color: 'warning', soft: 'warningSoft' },
  { color: 'danger', soft: 'dangerSoft', tint: 'diffRemove' },
  { color: 'info', soft: 'infoSoft' },
]

/** `color` (`#RRGGBB`) with the alpha of `like` (`#RRGGBBAA`), or opaque when `like` has none. */
function withAlphaOf(color: string, like: string): string {
  return like.length === 9 ? `${color.slice(0, 7)}${like.slice(7)}` : color.slice(0, 7)
}

function readable(color: string, backgrounds: readonly string[], min: number): string {
  return readableOn(color, backgrounds, min) ?? color
}

export function highContrastColors(colors: ThemeColors): ThemeColors {
  const surfaces = [colors.background, colors.surface, colors.surfaceRaised]
  const next: ThemeColors = { ...colors }
  for (const { color, soft, tint } of STATUS) {
    // The soft fill follows its color, and the color must read over that fill too: a few rounds
    // settle both (each round only moves the color further from the surfaces).
    let value = readable(colors[color], textBackgrounds(colors), HIGH_CONTRAST_TEXT)
    for (let round = 0; round < 4; round++) {
      const fill = withAlphaOf(value, colors[soft])
      const under = [composite(fill, colors.background), composite(fill, colors.surface)]
      const settled = readable(value, [...textBackgrounds(colors), ...under], HIGH_CONTRAST_TEXT)
      if (settled === value) break
      value = settled
    }
    next[color] = value
    next[soft] = withAlphaOf(value, colors[soft])
    if (tint) next[tint] = withAlphaOf(value, colors[tint])
  }
  // After the accent tint: the selected row is `accentSoft` over the surface.
  const text = textBackgrounds(next)
  next.text = readable(colors.text, text, HIGH_CONTRAST_TEXT)
  next.textMuted = readable(colors.textMuted, text, HIGH_CONTRAST_TEXT)
  next.textDim = readable(colors.textDim, surfaces, HIGH_CONTRAST_DECORATIVE)
  next.border = readable(colors.border, surfaces, HIGH_CONTRAST_BORDER)
  next.borderStrong = readable(colors.borderStrong, surfaces, HIGH_CONTRAST_BORDER_STRONG)
  next.accentInk = readable(colors.accentInk, [colors.accent], HIGH_CONTRAST_TEXT)
  return next
}
