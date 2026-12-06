import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, test } from 'vitest'
import { highContrastColors } from './high-contrast'
import { dark, latte } from './palettes'
import { boldFonts, fonts } from './tokens'
import { themeVariant } from './variants'

describe('themeVariant (#646)', () => {
  test('standard: the palette as designed, regular fonts', () => {
    const theme = themeVariant(dark, false, false)
    expect(theme.colors).toBe(dark.colors)
    expect(theme.ansi).toBe(dark.ansi)
    expect(theme.fonts).toBe(fonts)
    expect([theme.name, theme.scheme, theme.highContrast, theme.boldText]).toEqual([
      'dark',
      'dark',
      false,
      false,
    ])
  })

  test('Increase Contrast swaps the colors, Bold Text the fonts', () => {
    expect(themeVariant(latte, true, false).colors).toEqual(highContrastColors(latte.colors))
    expect(themeVariant(latte, false, true).fonts).toBe(boldFonts)
    expect(themeVariant(latte, true, true)).toMatchObject({
      name: 'latte',
      highContrast: true,
      boldText: true,
    })
  })

  test('one object per combination, so styles cached per theme stay valid', () => {
    expect(themeVariant(dark, true, true)).toBe(themeVariant(dark, true, true))
    expect(themeVariant(dark, true, false)).not.toBe(themeVariant(dark, false, false))
  })

  test('Bold Text makes every style one weight heavier', () => {
    expect(fonts).toEqual({
      regular: 'JetBrainsMono_400Regular',
      medium: 'JetBrainsMono_500Medium',
      bold: 'JetBrainsMono_700Bold',
      italic: 'JetBrainsMono_400Regular_Italic',
    })
    expect(boldFonts).toEqual({
      regular: 'JetBrainsMono_500Medium',
      medium: 'JetBrainsMono_700Bold',
      bold: 'JetBrainsMono_800ExtraBold',
      italic: 'JetBrainsMono_500Medium_Italic',
    })
  })
})

describe('fonts come from the theme', () => {
  const SRC = fileURLToPath(new URL('../..', import.meta.url))
  const files = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const path = join(dir, entry.name)
      if (entry.isDirectory()) return files(path)
      return /\.tsx?$/.test(entry.name) && !entry.name.endsWith('.test.ts') ? [path] : []
    })
  const IMPORT = /import\s*\{([^}]*)\}\s*from\s*'[^']*core\/theme(?:\/tokens)?'/g

  test('no component imports the static font families (they would ignore Bold Text)', () => {
    const offenders = files(SRC)
      .map((file) => relative(SRC, file))
      .filter((path) => !path.startsWith(`core${sep}theme${sep}`))
      .filter((path) => {
        const source = readFileSync(join(SRC, path), 'utf8')
        return [...source.matchAll(IMPORT)].some(([, names]) =>
          (names ?? '').split(',').some((name) => ['fonts', 'boldFonts'].includes(name.trim())),
        )
      })
    expect(offenders).toEqual([])
  })

  test('the app loads every face the two font families use', () => {
    const layout = readFileSync(join(SRC, 'app', '_layout.tsx'), 'utf8')
    for (const face of new Set([...Object.values(fonts), ...Object.values(boldFonts)])) {
      expect(layout, face).toMatch(new RegExp(`\\b${face},`))
    }
  })
})
