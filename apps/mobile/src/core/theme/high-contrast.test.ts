import { describe, expect, test } from 'vitest'
import { composite, contrast, textBackgrounds } from './contrast'
import {
  HIGH_CONTRAST_BORDER,
  HIGH_CONTRAST_BORDER_STRONG,
  HIGH_CONTRAST_DECORATIVE,
  HIGH_CONTRAST_TEXT,
  highContrastColors,
} from './high-contrast'
import { type ColorName, THEME_NAMES, THEMES } from './palettes'

const STATUS: [ColorName, ColorName][] = [
  ['accentText', 'accentSoft'],
  ['success', 'successSoft'],
  ['warning', 'warningSoft'],
  ['danger', 'dangerSoft'],
  ['info', 'infoSoft'],
]

describe.each(THEME_NAMES)('%s high contrast (#646)', (name) => {
  const standard = THEMES[name].colors
  const colors = highContrastColors(standard)
  const surfaces = [colors.background, colors.surface, colors.surfaceRaised]

  test('keeps the surfaces and the accent fill', () => {
    for (const token of ['background', 'surface', 'surfaceRaised', 'accent', 'scrim', 'backdrop'] as const) {
      expect(colors[token], token).toBe(standard[token])
    }
  })

  test('text and textMuted reach 7:1 on the surfaces and the selected row', () => {
    for (const token of ['text', 'textMuted'] as const) {
      for (const bg of textBackgrounds(colors)) {
        expect(contrast(colors[token], bg), `${token} on ${bg}`).toBeGreaterThanOrEqual(HIGH_CONTRAST_TEXT)
      }
    }
  })

  test.each(STATUS)('%s reaches 7:1 on the surfaces and on %s', (color, soft) => {
    const fills = [composite(colors[soft], colors.background), composite(colors[soft], colors.surface)]
    for (const bg of [...surfaces, ...fills]) {
      expect(contrast(colors[color], bg), `${color} on ${bg}`).toBeGreaterThanOrEqual(HIGH_CONTRAST_TEXT)
    }
  })

  test('the soft fills and diff tints follow their colors with the same alpha', () => {
    for (const [color, soft] of STATUS) {
      expect(colors[soft].slice(0, 7), soft).toBe(colors[color])
      expect(colors[soft].slice(7), soft).toBe(standard[soft].slice(7))
    }
    expect(colors.diffAdd.slice(0, 7)).toBe(colors.success)
    expect(colors.diffRemove.slice(0, 7)).toBe(colors.danger)
  })

  test('borders reach 3:1 (border) and 4.5:1 (borderStrong), icons 4.5:1', () => {
    for (const bg of surfaces) {
      expect(contrast(colors.border, bg)).toBeGreaterThanOrEqual(HIGH_CONTRAST_BORDER)
      expect(contrast(colors.borderStrong, bg)).toBeGreaterThanOrEqual(HIGH_CONTRAST_BORDER_STRONG)
      expect(contrast(colors.textDim, bg)).toBeGreaterThanOrEqual(HIGH_CONTRAST_DECORATIVE)
    }
  })

  test('text over the accent fill reaches 7:1', () => {
    expect(contrast(colors.accentInk, colors.accent)).toBeGreaterThanOrEqual(HIGH_CONTRAST_TEXT)
  })

  test('only raises contrast: no color gets closer to the background', () => {
    for (const token of Object.keys(standard) as ColorName[]) {
      if (colors[token].length !== 7 || standard[token].length !== 7) continue
      const bg = token === 'accentInk' ? standard.accent : standard.background
      expect(contrast(colors[token], bg) + 1e-9, token).toBeGreaterThanOrEqual(contrast(standard[token], bg))
    }
  })
})
