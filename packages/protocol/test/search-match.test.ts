import { describe, expect, test } from 'vitest'
import { fold, matchRanges, queryTerms, snippetAround } from '../src/index.ts'

describe('search matching', () => {
  test('folds case and accents and keeps the distinct query words in order', () => {
    expect(fold('Café POOL')).toBe('cafe pool')
    expect(queryTerms('  Café   POOL café ')).toEqual(['cafe', 'pool'])
    expect(queryTerms('!!! ...')).toEqual([])
  })

  test('matches whole words only, every term required', () => {
    const text = 'The connection pool is warm; pools are not'
    expect(matchRanges(text, ['pool'])).toEqual([{ start: 15, end: 19 }])
    expect(matchRanges(text, ['pool', 'warm'])).toEqual([
      { start: 15, end: 19 },
      { start: 23, end: 27 },
    ])
    expect(matchRanges(text, ['pool', 'missing'])).toEqual([])
    expect(matchRanges(text, ['poo'])).toEqual([])
    expect(matchRanges('Configuração do café', queryTerms('CAFE'))).toEqual([{ start: 16, end: 20 }])
    expect(matchRanges('anything', [])).toEqual([])
  })

  test('the snippet keeps whole words around the first match and shifts the ranges', () => {
    const short = 'hello pool'
    expect(snippetAround(short, matchRanges(short, ['pool']))).toEqual({
      snippet: short,
      ranges: [{ start: 6, end: 10 }],
      cutStart: false,
      cutEnd: false,
    })
    const words = Array.from({ length: 80 }, (_, i) => `word${i}`)
    const text = words.join(' ')
    const middle = snippetAround(text, matchRanges(text, ['word50']), 60)
    expect(middle.snippet.length).toBeLessThanOrEqual(60)
    expect(middle.cutStart).toBe(true)
    expect(middle.cutEnd).toBe(true)
    expect(text.includes(middle.snippet)).toBe(true)
    expect(middle.snippet.split(' ').every((word) => words.includes(word))).toBe(true)
    const [range] = middle.ranges
    expect(range && middle.snippet.slice(range.start, range.end)).toBe('word50')
    const head = snippetAround(text, matchRanges(text, ['word0']), 60)
    expect(head).toMatchObject({ cutStart: false, cutEnd: true, ranges: [{ start: 0, end: 5 }] })
  })
})
