import type { ThemeColors } from './palettes'

/**
 * WCAG 2 contrast on hex colors (#644): shared by the palette test and by the app, which makes
 * colors that come from outside the theme (a profile's color) readable on the theme's surfaces.
 */

type Rgba = { r: number; g: number; b: number; a: number }

/** HIG minimums: text up to 17 pt, and bold text. */
export const TEXT_CONTRAST = 4.5
export const BOLD_TEXT_CONTRAST = 3

const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i

/** Luminance where black and white text contrast equally: above it a background reads as light. */
const CROSSOVER = 0.179

/** Lightness change per step when `readableOn` adjusts a color. */
const STEP = 0.005

/** `#RGB`, `#RRGGBB` or `#RRGGBBAA` as channels from 0 to 1, or `undefined` for anything else. */
export function parseHex(color: string): Rgba | undefined {
  const digits = HEX.exec(color.trim())?.[1]
  if (!digits) return undefined
  const hex = digits.length === 3 ? [...digits].map((c) => c + c).join('') : digits
  const channel = (i: number) => Number.parseInt(hex.slice(i, i + 2), 16) / 255
  return { r: channel(0), g: channel(2), b: channel(4), a: hex.length === 8 ? channel(6) : 1 }
}

function required(color: string): Rgba {
  const rgba = parseHex(color)
  if (!rgba) throw new Error(`Not a hex color: ${color}`)
  return rgba
}

function toHex({ r, g, b }: { r: number; g: number; b: number }): string {
  const part = (v: number) =>
    Math.round(Math.min(1, Math.max(0, v)) * 255)
      .toString(16)
      .padStart(2, '0')
  return `#${part(r)}${part(g)}${part(b)}`.toUpperCase()
}

/** WCAG 2 relative luminance of a color (its alpha is ignored). */
export function luminance(color: string): number {
  const { r, g, b } = required(color)
  const linear = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)
}

/** WCAG 2 contrast ratio between two colors, from 1 to 21. */
export function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]
  return (light + 0.05) / (dark + 0.05)
}

/** `top`, with its alpha, drawn over `bottom`: the opaque `#RRGGBB` people see. */
export function composite(top: string, bottom: string): string {
  const over = required(top)
  const under = required(bottom)
  const mix = (a: number, b: number) => over.a * a + (1 - over.a) * b
  return toHex({ r: mix(over.r, under.r), g: mix(over.g, under.g), b: mix(over.b, under.b) })
}

function toHsl({ r, g, b }: Rgba): [number, number, number] {
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  if (max === min) return [0, 0, l]
  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return [h / 6, s, l]
}

function fromHsl(h: number, s: number, l: number): { r: number; g: number; b: number } {
  if (s === 0) return { r: l, g: l, b: l }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s
  const p = 2 * l - q
  const channel = (t: number) => {
    const x = t < 0 ? t + 1 : t > 1 ? t - 1 : t
    if (x < 1 / 6) return p + (q - p) * 6 * x
    if (x < 1 / 2) return q
    if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6
    return p
  }
  return { r: channel(h + 1 / 3), g: channel(h), b: channel(h - 1 / 3) }
}

/**
 * `color` as it should be drawn as text over every one of `backgrounds` to reach `min`: unchanged
 * when it already does, otherwise the same hue and saturation with its lightness moved away from
 * the backgrounds (darker over light ones, lighter over dark ones) until it reaches `min`, or black
 * or white when nothing in between does. `undefined` when `color` is not a hex color.
 */
export function readableOn(color: string, backgrounds: readonly string[], min: number): string | undefined {
  const rgba = parseHex(color)
  if (!rgba) return undefined
  const passes = (candidate: string) => backgrounds.every((bg) => contrast(candidate, bg) >= min)
  if (passes(color.trim())) return color.trim()
  const mean = backgrounds.reduce((sum, bg) => sum + luminance(bg), 0) / backgrounds.length
  const direction = mean > CROSSOVER ? -1 : 1
  const [h, s, l] = toHsl(rgba)
  for (let lightness = l + direction * STEP; lightness > 0 && lightness < 1; lightness += direction * STEP) {
    const candidate = toHex(fromHsl(h, s, lightness))
    if (passes(candidate)) return candidate
  }
  return direction < 0 ? '#000000' : '#FFFFFF'
}

/** What text sits on in a theme: its three surfaces and the selected row (`accentSoft` over `surface`). */
export function textBackgrounds(colors: ThemeColors): string[] {
  return [
    colors.background,
    colors.surface,
    colors.surfaceRaised,
    composite(colors.accentSoft, colors.surface),
  ]
}

const readableCache = new Map<string, string | undefined>()

/**
 * A color from outside the theme (a profile's) as text in it: adjusted by `readableOn` to 4.5:1,
 * or 3:1 for bold text, over `textBackgrounds`. `undefined` without a hex color, so the caller
 * falls back to a theme color.
 */
export function readableTextColor(
  color: string | undefined,
  colors: ThemeColors,
  bold: boolean,
): string | undefined {
  if (!color) return undefined
  const key = `${color}|${colors.background}|${colors.surface}|${colors.surfaceRaised}|${colors.accentSoft}|${bold}`
  if (readableCache.has(key)) return readableCache.get(key)
  if (readableCache.size > 256) readableCache.clear()
  const readable = readableOn(color, textBackgrounds(colors), bold ? BOLD_TEXT_CONTRAST : TEXT_CONTRAST)
  readableCache.set(key, readable)
  return readable
}
