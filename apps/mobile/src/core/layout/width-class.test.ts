import { describe, expect, test } from 'vitest'
import {
  getLayoutClass,
  getWidthClass,
  inspectorMode,
  REGULAR_HEIGHT_BREAKPOINT,
  REGULAR_WIDTH_BREAKPOINT,
  sidebarMode,
  WIDE_WIDTH_BREAKPOINT,
} from './width-class'

/** A tall enough window, so only the width decides. */
const TALL = 1000

describe('getWidthClass', () => {
  test('iPhone width is compact', () => {
    expect(getWidthClass(390, 844)).toBe('compact')
  })

  test('narrow Split View and Slide Over are compact', () => {
    expect(getWidthClass(320, TALL)).toBe('compact')
    expect(getWidthClass(REGULAR_WIDTH_BREAKPOINT - 1, TALL)).toBe('compact')
  })

  test('iPad mini portrait is regular, the breakpoint included', () => {
    expect(getWidthClass(744, 1133)).toBe('regular')
    expect(getWidthClass(REGULAR_WIDTH_BREAKPOINT, TALL)).toBe('regular')
  })

  test('an iPhone in landscape is compact although it is wide (#668)', () => {
    expect(getWidthClass(956, 440)).toBe('compact')
    expect(getWidthClass(874, 402)).toBe('compact')
  })
})

describe('getLayoutClass', () => {
  test('phone, two columns, three columns', () => {
    expect(getLayoutClass(390, 844)).toBe('compact')
    expect(getLayoutClass(820, 1180)).toBe('regular')
    expect(getLayoutClass(WIDE_WIDTH_BREAKPOINT - 1, TALL)).toBe('regular')
    expect(getLayoutClass(WIDE_WIDTH_BREAKPOINT, TALL)).toBe('wide')
    expect(getLayoutClass(1180, 820)).toBe('wide')
  })

  test('a short window is one pane at any width (#668)', () => {
    expect(getLayoutClass(956, 440)).toBe('compact')
    expect(getLayoutClass(1400, REGULAR_HEIGHT_BREAKPOINT - 1)).toBe('compact')
    expect(getLayoutClass(1400, REGULAR_HEIGHT_BREAKPOINT)).toBe('wide')
  })

  test('the shortest iPad windows keep their columns', () => {
    // iPad mini in landscape, and half of it in Split View.
    expect(getLayoutClass(1133, 744)).toBe('wide')
    expect(getLayoutClass(744, 744)).toBe('regular')
  })
})

describe('pane modes', () => {
  test('the sidebar slides over the conversation only on two-column portrait', () => {
    expect(sidebarMode('compact', true)).toBe('none')
    expect(sidebarMode('regular', false)).toBe('inline')
    expect(sidebarMode('regular', true)).toBe('overlay')
    expect(sidebarMode('wide', true)).toBe('inline')
  })

  test('the inspector is a column when wide, a sheet on two columns, absent on phones', () => {
    expect(inspectorMode('wide')).toBe('inline')
    expect(inspectorMode('regular')).toBe('overlay')
    expect(inspectorMode('compact')).toBe('none')
  })
})
