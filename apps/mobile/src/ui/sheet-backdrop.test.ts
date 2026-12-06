import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, test } from 'vitest'

const SRC = fileURLToPath(new URL('..', import.meta.url))

const PRESSABLE = /<(?:Pressable|Touchable\w*)\b/g
const MODAL = /<Modal\b/g

/** Index just past the `>` that ends the opening tag starting at `start`, and whether it is `/>`. */
function openingTagEnd(source: string, start: number): { end: number; selfClosing: boolean } {
  let depth = 0
  for (let i = start; i < source.length; i++) {
    const char = source[i]
    if (char === '{') depth++
    else if (char === '}') depth--
    else if (depth === 0 && char === '/' && source[i + 1] === '>') return { end: i + 2, selfClosing: true }
    else if (depth === 0 && char === '>') return { end: i + 1, selfClosing: false }
  }
  return { end: source.length, selfClosing: true }
}

function lineOf(source: string, index: number): number {
  return source.slice(0, index).split('\n').length
}

/**
 * Lines where a pressable with content is a sheet's backdrop (#643): its props mention `backdrop`, or
 * it is the first element inside a `<Modal>`. Self-closing pressables (a backdrop drawn as a sibling
 * behind the sheet) are fine.
 */
function nestingBackdrops(source: string): number[] {
  const firstInModal = new Set<number>()
  for (const modal of source.matchAll(MODAL)) {
    const { end } = openingTagEnd(source, modal.index)
    const child = source.slice(end).search(/<[A-Za-z]/)
    if (child >= 0) firstInModal.add(end + child)
  }
  const lines: number[] = []
  for (const match of source.matchAll(PRESSABLE)) {
    const { end, selfClosing } = openingTagEnd(source, match.index)
    if (selfClosing) continue
    if (/backdrop/i.test(source.slice(match.index, end)) || firstInModal.has(match.index)) {
      lines.push(lineOf(source, match.index))
    }
  }
  return lines
}

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return sourceFiles(path)
    return entry.name.endsWith('.tsx') ? [path] : []
  })
}

describe('nestingBackdrops', () => {
  test('flags a pressable backdrop that wraps the sheet', () => {
    const source = [
      '<Modal visible transparent>',
      '  <Pressable style={styles.backdrop} onPress={onClose}>',
      '    <Pressable style={styles.sheet}>',
      '      <Text>Hi</Text>',
      '    </Pressable>',
      '  </Pressable>',
      '</Modal>',
    ].join('\n')
    expect(nestingBackdrops(source)).toEqual([2])
  })

  test('flags the first pressable inside a Modal whatever its style is called', () => {
    const source =
      '<Modal visible={open} onRequestClose={() => close()}>\n  <Pressable style={s.fill} onPress={close}>\n    <View />\n  </Pressable>\n</Modal>'
    expect(nestingBackdrops(source)).toEqual([2])
  })

  test('arrow functions in props do not end the tag early', () => {
    const source =
      '<Pressable\n  onPress={() => close()}\n  style={({ pressed }) => [styles.backdrop, pressed && styles.dim]}\n>\n  <Text />\n</Pressable>'
    expect(nestingBackdrops(source)).toEqual([1])
  })

  test('allows a self-closing backdrop drawn as a sibling of the sheet', () => {
    const source = [
      '<Modal visible transparent>',
      '  <View style={styles.backdrop}>',
      '    <Pressable style={StyleSheet.absoluteFill} accessible={false} onPress={onClose} />',
      '    <View accessibilityViewIsModal style={styles.sheet}>',
      '      <Pressable onPress={choose}><Text>Row</Text></Pressable>',
      '    </View>',
      '  </View>',
      '</Modal>',
    ].join('\n')
    expect(nestingBackdrops(source)).toEqual([])
  })

  test('allows pressable rows that are not backdrops', () => {
    expect(
      nestingBackdrops('<Pressable style={styles.row} onPress={open}>\n  <Text />\n</Pressable>'),
    ).toEqual([])
  })
})

describe('sheets', () => {
  test('no sheet nests its content inside a pressable backdrop', () => {
    const offenders = sourceFiles(SRC).flatMap((file) =>
      nestingBackdrops(readFileSync(file, 'utf8')).map((line) => `${relative(SRC, file)}:${line}`),
    )
    expect(offenders).toEqual([])
  })
})
