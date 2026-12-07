import { describe, expect, test } from 'vitest'
import { answersFit } from './answers'

/** The answer row inside the strip's card in the 340 pt iPad sidebar (16 pt margins, 13 pt padding). */
const SIDEBAR_ROW = 340 - 2 * 16 - 2 * 13
/** The same row on a 393 pt iPhone. */
const PHONE_ROW = 393 - 2 * 16 - 2 * 13

describe('answersFit', () => {
  test('English fits in the iPad sidebar', () => {
    expect(answersFit(SIDEBAR_ROW, ['Deny', 'Always', 'Allow'], 1)).toBe(true)
  })

  test('"Permitir" does not fit three across in the iPad sidebar, so the answers stack', () => {
    expect(answersFit(SIDEBAR_ROW, ['Negar', 'Sempre', 'Permitir'], 1)).toBe(false)
    expect(answersFit(SIDEBAR_ROW, ['Denegar', 'Siempre', 'Permitir'], 1)).toBe(false)
  })

  test('without Always, two answers fit in the sidebar', () => {
    expect(answersFit(SIDEBAR_ROW, ['Negar', 'Permitir'], 1)).toBe(true)
  })

  test('on a phone the row fits up to the largest standard text size', () => {
    expect(answersFit(PHONE_ROW, ['Denegar', 'Siempre', 'Permitir'], 1)).toBe(true)
    expect(answersFit(PHONE_ROW, ['Denegar', 'Siempre', 'Permitir'], 1.24)).toBe(true)
    expect(answersFit(PHONE_ROW, ['Denegar', 'Siempre', 'Permitir'], 1.35)).toBe(false)
  })

  test('an unmeasured row counts as fitting', () => {
    expect(answersFit(0, ['Negar', 'Sempre', 'Permitir'], 1)).toBe(true)
  })
})
