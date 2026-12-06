import { describe, expect, test } from 'vitest'
import { paneShown, revealPane, togglePane } from './panes'

const closed = { hidden: false, open: false }

describe('side panes (#653)', () => {
  test('an inline column shows unless hidden; an overlay while open; nothing on a phone', () => {
    expect(paneShown('inline', false, false)).toBe(true)
    expect(paneShown('inline', true, true)).toBe(false)
    expect(paneShown('overlay', false, true)).toBe(true)
    expect(paneShown('overlay', true, false)).toBe(false)
    expect(paneShown('none', false, true)).toBe(false)
  })

  test('the toggle flips the remembered flag inline and the open state as an overlay', () => {
    expect(togglePane('inline', closed)).toEqual({ hidden: true, open: false })
    expect(togglePane('inline', { hidden: true, open: false })).toEqual(closed)
    expect(togglePane('overlay', closed)).toEqual({ hidden: false, open: true })
    expect(togglePane('none', closed)).toEqual(closed)
  })

  test('hiding a column does not touch the overlay state, and the other way round', () => {
    expect(togglePane('inline', { hidden: false, open: true })).toEqual({ hidden: true, open: true })
    expect(togglePane('overlay', { hidden: true, open: false })).toEqual({ hidden: true, open: true })
  })

  test('reveal shows the pane in either mode', () => {
    expect(revealPane('inline', { hidden: true, open: false })).toEqual(closed)
    expect(revealPane('overlay', closed)).toEqual({ hidden: false, open: true })
    expect(revealPane('none', closed)).toEqual(closed)
  })
})
