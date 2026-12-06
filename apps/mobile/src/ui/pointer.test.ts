import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, test } from 'vitest'
import { hasPointer } from './pointer'

const SRC = fileURLToPath(new URL('..', import.meta.url))
const press = () => undefined

describe('hasPointer (#668)', () => {
  test('a control that acts on a tap, or on a press for press-and-hold', () => {
    expect(hasPointer({ onPress: press })).toBe(true)
    expect(hasPointer({ onPressIn: press })).toBe(true)
    expect(hasPointer({ onPress: press, disabled: false })).toBe(true)
    expect(hasPointer({ onPress: press, disabled: null })).toBe(true)
  })

  test('not when disabled, nor without a tap action (long press only)', () => {
    expect(hasPointer({ onPress: press, disabled: true })).toBe(false)
    expect(hasPointer({ onPressIn: press, disabled: true })).toBe(false)
    expect(hasPointer({})).toBe(false)
    expect(hasPointer({ onPress: undefined })).toBe(false)
  })
})

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return sourceFiles(path)
    return /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) ? [path] : []
  })
}

/** Values imported from `react-native` in `source` (type-only names left out). */
function reactNativeValues(source: string): string[] {
  const names: string[] = []
  for (const [, list] of source.matchAll(/import\s*\{([^}]*)\}\s*from\s*'react-native'/g)) {
    for (const item of (list ?? '').split(',')) {
      const name = item.trim()
      if (name && !name.startsWith('type ')) names.push(name.split(/\s+as\s+/)[0] ?? name)
    }
  }
  return names
}

describe('one Pressable for the whole app (#668)', () => {
  test('reads value imports, not types', () => {
    expect(
      reactNativeValues("import { Pressable, type PressableProps, View } from 'react-native'\n"),
    ).toEqual(['Pressable', 'View'])
    expect(reactNativeValues("import {\n  Pressable as Native,\n} from 'react-native'")).toEqual([
      'Pressable',
    ])
  })

  test('no pressable comes from react-native outside ui/Pressable.tsx', () => {
    const offenders = sourceFiles(SRC)
      .map((path) => relative(SRC, path))
      .filter((path) => path !== join('ui', 'Pressable.tsx'))
      .filter((path) =>
        reactNativeValues(readFileSync(join(SRC, path), 'utf8')).some((name) =>
          /^(?:Pressable|Touchable\w*)$/.test(name),
        ),
      )
    expect(offenders).toEqual([])
  })
})
