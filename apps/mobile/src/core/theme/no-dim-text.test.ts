import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, test } from 'vitest'

const SRC = fileURLToPath(new URL('../..', import.meta.url))

/**
 * `textDim` is decorative (#644): icons may use it, text may not. `Text` only takes text tokens, so
 * the typecheck covers it; what remains are plain strings: placeholders and `color:` in styles.
 */
const DIM_TEXT = [/placeholderTextColor=\{[^}]*\btextDim\b/, /\bcolor:\s*[\w.]*\btextDim\b/]

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return sourceFiles(path)
    return /\.tsx?$/.test(entry.name) && !entry.name.endsWith('.test.ts') ? [path] : []
  })
}

describe('dim text', () => {
  test('the patterns catch dim placeholders and styles but not icons', () => {
    const hits = (line: string) => DIM_TEXT.some((pattern) => pattern.test(line))
    expect(hits('placeholderTextColor={colors.textDim}')).toBe(true)
    expect(hits('style={{ color: theme.colors.textDim }}')).toBe(true)
    expect(hits('  label: { color: theme.colors.textDim, fontSize: 12 },')).toBe(true)
    expect(hits('<ChevronRight size={16} color={colors.textDim} />')).toBe(false)
    expect(hits('placeholderTextColor={colors.textMuted}')).toBe(false)
  })

  test('no placeholder or text style uses textDim', () => {
    const offenders = sourceFiles(SRC)
      .map((file) => relative(SRC, file))
      .filter((path) => !path.startsWith(`core${sep}theme${sep}`))
      .flatMap((path) =>
        readFileSync(join(SRC, path), 'utf8')
          .split('\n')
          .flatMap((line, index) =>
            DIM_TEXT.some((pattern) => pattern.test(line)) ? [`${path}:${index + 1}`] : [],
          ),
      )
    expect(offenders).toEqual([])
  })
})
