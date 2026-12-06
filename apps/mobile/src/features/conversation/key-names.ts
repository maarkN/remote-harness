import type { Key } from '@remote-harness/protocol'
import type { TFunction } from '../../core/i18n/create'

type Digit = '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9'

const DIGIT = /^[0-9]$/

function isDigit(key: Key): key is Digit {
  return DIGIT.test(key)
}

/**
 * What a screen reader says for a key bar key instead of its glyph (#647): "Control-C", "Return",
 * "Up arrow"…; digits are read as themselves.
 */
export function keyAccessibilityName(key: Key, t: TFunction): string {
  return isDigit(key) ? key : t(`a11y.keys.${key}`)
}
