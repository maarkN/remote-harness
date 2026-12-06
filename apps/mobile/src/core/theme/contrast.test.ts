import { describe, expect, test } from 'vitest'
import { AGENT_COLORS } from './agents'
import {
  BOLD_TEXT_CONTRAST,
  composite,
  contrast,
  luminance,
  parseHex,
  readableOn,
  readableTextColor,
  TEXT_CONTRAST,
  textBackgrounds,
} from './contrast'
import { THEME_NAMES, THEMES } from './palettes'

/** The daemon setup's default profile colors (`apps/daemon/src/features/setup/profiles.ts`). */
const SETUP_PROFILE_COLORS = ['#D97757', '#61AFEF', '#98C379', '#C678DD', '#E5C07B', '#56B6C2']

describe('parseHex', () => {
  test('reads #RGB, #RRGGBB and #RRGGBBAA', () => {
    expect(parseHex('#fff')).toEqual({ r: 1, g: 1, b: 1, a: 1 })
    expect(parseHex('#FF0000')).toEqual({ r: 1, g: 0, b: 0, a: 1 })
    expect(parseHex('#00000080')?.a).toBeCloseTo(128 / 255)
  })

  test('refuses anything else', () => {
    expect(parseHex('tomato')).toBeUndefined()
    expect(parseHex('#12345')).toBeUndefined()
    expect(parseHex('rgb(0,0,0)')).toBeUndefined()
  })
})

describe('contrast', () => {
  test('black on white is 21:1 and a color on itself 1:1', () => {
    expect(contrast('#000000', '#FFFFFF')).toBeCloseTo(21)
    expect(contrast('#FFFFFF', '#000000')).toBeCloseTo(21)
    expect(contrast('#E8A33D', '#E8A33D')).toBe(1)
  })

  test('matches known WCAG ratios', () => {
    expect(contrast('#767676', '#FFFFFF')).toBeCloseTo(4.54, 2)
    expect(luminance('#FFFFFF')).toBe(1)
  })
})

describe('composite', () => {
  test('mixes a translucent color over an opaque one', () => {
    expect(composite('#FFFFFF80', '#000000')).toBe('#808080')
    expect(composite('#E8A33D', '#161616')).toBe('#E8A33D')
    expect(composite('#00000000', '#123456')).toBe('#123456')
  })
})

describe('readableOn', () => {
  const light = ['#FFFFFF', '#F3F3F1']
  const dark = ['#0D0D0D', '#161616']

  test('keeps a color that already reaches the ratio', () => {
    expect(readableOn('#1B1A19', light, 4.5)).toBe('#1B1A19')
    expect(readableOn('#E8A33D', dark, 4.5)).toBe('#E8A33D')
  })

  test('darkens a pale color over light backgrounds, keeping its hue', () => {
    const color = readableOn('#E5C07B', light, 4.5)
    expect(color).toBeDefined()
    for (const bg of light) expect(contrast(color!, bg)).toBeGreaterThanOrEqual(4.5)
    expect(luminance(color!)).toBeLessThan(luminance('#E5C07B'))
    const { r, g, b } = parseHex(color!)!
    expect(r).toBeGreaterThan(g)
    expect(g).toBeGreaterThan(b)
  })

  test('lightens a deep color over dark backgrounds', () => {
    const color = readableOn('#3A2E8C', dark, 4.5)
    for (const bg of dark) expect(contrast(color!, bg)).toBeGreaterThanOrEqual(4.5)
    expect(luminance(color!)).toBeGreaterThan(luminance('#3A2E8C'))
  })

  test('only moves as far as needed', () => {
    const color = readableOn('#98C379', ['#FFFFFF'], 3)
    expect(contrast(color!, '#FFFFFF')).toBeGreaterThanOrEqual(3)
    expect(contrast(color!, '#FFFFFF')).toBeLessThan(3.2)
  })

  test('stops at black or white when no shade is enough', () => {
    expect(readableOn('#808080', ['#777777'], 21)).toBe('#000000')
    expect(readableOn('#808080', ['#111111'], 21)).toBe('#FFFFFF')
  })

  test('gives up on colors that are not hex', () => {
    expect(readableOn('tomato', light, 4.5)).toBeUndefined()
  })
})

describe('readableTextColor', () => {
  const profileColors = [...SETUP_PROFILE_COLORS, ...Object.values(AGENT_COLORS)]

  test.each(THEME_NAMES)('profile colors are readable as text in %s', (name) => {
    const { colors } = THEMES[name]
    for (const color of profileColors) {
      for (const bold of [true, false]) {
        const readable = readableTextColor(color, colors, bold)
        const min = bold ? BOLD_TEXT_CONTRAST : TEXT_CONTRAST
        for (const bg of textBackgrounds(colors)) {
          expect(contrast(readable!, bg), `${color} (bold: ${bold}) on ${bg}`).toBeGreaterThanOrEqual(min)
        }
      }
    }
  })

  test('leaves colors that already read well alone', () => {
    expect(readableTextColor('#E8E6E3', THEMES.dark.colors, false)).toBe('#E8E6E3')
  })

  test('falls back without a hex color', () => {
    expect(readableTextColor(undefined, THEMES.light.colors, true)).toBeUndefined()
    expect(readableTextColor('', THEMES.light.colors, true)).toBeUndefined()
    expect(readableTextColor('tomato', THEMES.light.colors, true)).toBeUndefined()
  })

  test('the selected row is one of the backgrounds', () => {
    const { colors } = THEMES.dark
    expect(textBackgrounds(colors)).toContain(composite(colors.accentSoft, colors.surface))
  })
})
