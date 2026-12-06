import { describe, expect, test } from 'vitest'
import { codeEntry, shownCode } from './confirm-code'

describe('confirmation code entry', () => {
  test('keeps digits only, at most six', () => {
    expect(codeEntry('12a 3-4')).toEqual({ digits: '1234', complete: false })
    expect(codeEntry('123 4567')).toEqual({ digits: '123456', complete: true })
  })

  test('is complete at the sixth digit, typed or pasted with a space', () => {
    expect(codeEntry('12345').complete).toBe(false)
    expect(codeEntry('123 456')).toEqual({ digits: '123456', complete: true })
  })

  test('shows the digits grouped like the computer does', () => {
    expect(shownCode('12')).toBe('12')
    expect(shownCode('123')).toBe('123')
    expect(shownCode('1234')).toBe('123 4')
    expect(shownCode('123456')).toBe('123 456')
  })
})
