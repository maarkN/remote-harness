import { CONFIRMATION_CODE_LENGTH } from '@remote-harness/protocol'

/**
 * What the confirmation field holds after a keystroke or a paste (#658): only its digits, at most
 * six, and whether they are all there (Pair turns on and the code goes out by itself).
 */
export function codeEntry(text: string): { digits: string; complete: boolean } {
  const digits = text.replace(/\D/g, '').slice(0, CONFIRMATION_CODE_LENGTH)
  return { digits, complete: digits.length === CONFIRMATION_CODE_LENGTH }
}

/** The digits as the computer shows them: `123 456`, or `12` while typing. */
export function shownCode(digits: string): string {
  return digits.length > 3 ? `${digits.slice(0, 3)} ${digits.slice(3)}` : digits
}
