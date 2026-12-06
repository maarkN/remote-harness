import { describe, expect, test } from 'vitest'
import { AGENT_COLORS, AGENT_IDS } from './agents'
import { composite, contrast } from './contrast'
import {
  ANSI_NAMES,
  type ColorName,
  DEFAULT_THEME,
  dark,
  latte,
  light,
  type Palette,
  TEXT_COLORS,
  THEME_NAMES,
  THEMES,
} from './palettes'

const HEX = /^#[0-9A-F]{6}(?:[0-9A-F]{2})?$/

/** Every token any theme defines: each theme must define all of them. */
const TOKENS = [...new Set(Object.values(THEMES).flatMap((theme) => Object.keys(theme.colors)))].sort()

/** Text colors drawn on the surfaces (`accentInk` only goes over the accent fill). */
const SURFACE_TEXT = TEXT_COLORS.filter((token) => token !== 'accentInk')

/** Each color that labels its own soft fill (badges, swipe actions, Allow/Deny, banners). */
const ON_SOFT: [ColorName, ColorName][] = [
  ['accentText', 'accentSoft'],
  ['success', 'successSoft'],
  ['warning', 'warningSoft'],
  ['danger', 'dangerSoft'],
  ['info', 'infoSoft'],
]

/** Body text up to 17 pt (HIG, WCAG AA). */
const TEXT_MIN = 4.5
/** Decorative glyphs, icons and borders (non-text contrast). */
const DECORATIVE_MIN = 3

describe('palettes', () => {
  test('every theme is registered under its own name', () => {
    expect(Object.keys(THEMES).sort()).toEqual([...THEME_NAMES].sort())
    for (const name of THEME_NAMES) expect(THEMES[name].name).toBe(name)
    expect(THEMES[DEFAULT_THEME]).toBe(dark)
  })

  test.each(THEME_NAMES)('%s defines every token with a valid color', (name) => {
    const theme: Palette = THEMES[name]
    expect(Object.keys(theme.colors).sort()).toEqual(TOKENS)
    for (const [token, value] of Object.entries(theme.colors)) expect(value, token).toMatch(HEX)
  })

  test.each(THEME_NAMES)('%s defines the 16 ANSI colors', (name) => {
    const { ansi } = THEMES[name]
    expect(Object.keys(ansi).sort()).toEqual([...ANSI_NAMES].sort())
    for (const [key, value] of Object.entries(ansi)) expect(value, key).toMatch(HEX)
  })

  describe.each(THEME_NAMES)('%s contrast (#644)', (name) => {
    const { colors } = THEMES[name]
    const surfaces = {
      background: colors.background,
      surface: colors.surface,
      surfaceRaised: colors.surfaceRaised,
    }

    test.each(SURFACE_TEXT)('%s reaches 4.5:1 on every surface', (token) => {
      for (const [surface, value] of Object.entries(surfaces)) {
        expect(contrast(colors[token], value), `${token} on ${surface}`).toBeGreaterThanOrEqual(TEXT_MIN)
      }
    })

    test('text and textMuted reach 4.5:1 on the selected row', () => {
      const selected = composite(colors.accentSoft, colors.surface)
      for (const token of ['text', 'textMuted'] as const) {
        expect(contrast(colors[token], selected), token).toBeGreaterThanOrEqual(TEXT_MIN)
      }
    })

    test.each(ON_SOFT)('%s reaches 4.5:1 on %s over the background and the surface', (fg, soft) => {
      for (const surface of ['background', 'surface'] as const) {
        const fill = composite(colors[soft], colors[surface])
        expect(contrast(colors[fg], fill), `${fg} on ${soft} over ${surface}`).toBeGreaterThanOrEqual(
          TEXT_MIN,
        )
      }
    })

    test('accentInk reaches 4.5:1 on the accent fill', () => {
      expect(contrast(colors.accentInk, colors.accent)).toBeGreaterThanOrEqual(TEXT_MIN)
    })

    test('textDim stays decorative at 3:1 on every surface', () => {
      for (const [surface, value] of Object.entries(surfaces)) {
        expect(contrast(colors.textDim, value), `textDim on ${surface}`).toBeGreaterThanOrEqual(
          DECORATIVE_MIN,
        )
      }
    })
  })

  test('dark keeps the terminal look with the amber accent and the new warning', () => {
    expect(dark.scheme).toBe('dark')
    expect(dark.colors.background).toBe('#0D0D0D')
    expect(dark.colors.text).toBe('#E8E6E3')
    expect(dark.colors.accent).toBe('#E8A33D')
    expect(dark.colors.accentText).toBe(dark.colors.accent)
    expect(dark.colors.warning).toBe('#F3DC7A')
    expect(dark.colors.accent).not.toBe(AGENT_COLORS.claude)
  })

  test('light themes darken the accent where it is text', () => {
    expect(light.scheme).toBe('light')
    expect(latte.scheme).toBe('light')
    expect(light.colors.accentText).toBe('#925B09')
    expect(latte.colors.accentText).toBe('#A33E00')
    expect(THEMES.dracula.colors.accent).toBe('#BD93F9')
    expect(THEMES.mocha.colors.accent).toBe('#FAB387')
  })
})

describe('agent colors', () => {
  test('every agent has a fixed, distinct color', () => {
    expect(Object.keys(AGENT_COLORS).sort()).toEqual([...AGENT_IDS].sort())
    const values = Object.values(AGENT_COLORS)
    for (const value of values) expect(value).toMatch(HEX)
    expect(new Set(values).size).toBe(values.length)
    expect(AGENT_COLORS.claude).toBe('#D97757')
  })
})
