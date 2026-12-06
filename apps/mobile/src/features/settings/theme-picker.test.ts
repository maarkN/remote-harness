import { describe, expect, test } from 'vitest'
import { createI18n } from '@/core/i18n/create'
import { themeRowDetail, themeRowLabel, themeRows } from './theme-picker'

const en = createI18n('en-US').t
const pt = createI18n('pt-BR').t

describe('themeRows (#667)', () => {
  test('one row per family, each naming its two halves', () => {
    expect(themeRows('remoteHarness', en)).toEqual([
      { family: 'remoteHarness', label: 'Remote Harness', halves: 'Dark · Light', selected: true },
      { family: 'catppuccin', label: 'Catppuccin', halves: 'Mocha · Latte', selected: false },
      { family: 'dracula', label: 'Dracula', halves: 'Dracula · Light', selected: false },
    ])
  })

  test('marks the saved family', () => {
    expect(
      themeRows('catppuccin', pt)
        .filter((row) => row.selected)
        .map((row) => row.family),
    ).toEqual(['catppuccin'])
    expect(themeRows('remoteHarness', pt)[0]?.halves).toBe('Escuro · Claro')
  })
})

describe('themeRowLabel and themeRowDetail', () => {
  test('the row names the family, the line under it the half on screen', () => {
    expect(themeRowLabel('catppuccin', en)).toBe('Theme · Catppuccin')
    expect(themeRowDetail('catppuccin', 'dark', en)).toBe('Mocha now · follows the system')
    expect(themeRowDetail('catppuccin', 'light', en)).toBe('Latte now · follows the system')
    expect(themeRowDetail('dracula', 'light', pt)).toBe('Claro agora · segue o sistema')
  })
})
