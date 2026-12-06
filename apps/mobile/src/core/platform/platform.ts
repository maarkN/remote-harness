import type { DevicePlatform } from '@remote-harness/protocol'

/** Platform reported to the daemon in `device.register` (undefined on web, which has no push). */
export function devicePlatform(os: string): DevicePlatform | undefined {
  return os === 'ios' || os === 'android' ? os : undefined
}

/**
 * KeyboardAvoidingView behavior: iOS pads the content; Android resizes the window itself
 * (`softwareKeyboardLayoutMode: 'resize'`), so the view must not add its own offset.
 */
export function keyboardBehavior(os: string): 'padding' | undefined {
  return os === 'ios' ? 'padding' : undefined
}

/** Default `keyboardVerticalOffset` until a screen or sheet measured where it starts on screen. */
export const DEFAULT_KEYBOARD_OFFSET = 90

/**
 * `KeyboardAvoidingView` compares its frame (relative to its parent) with the keyboard's screen
 * position, so its offset must be where the parent starts in the window. A fixed guess shorter than
 * the real header lets the keyboard (and its suggestions bar) cover the bottom of the composer.
 */
export function keyboardOffset(parentWindowY: number | null): number {
  return parentWindowY !== null && Number.isFinite(parentWindowY) && parentWindowY >= 0
    ? Math.round(parentWindowY)
    : DEFAULT_KEYBOARD_OFFSET
}

/** The major version of the OS from `Platform.Version` (`'26.1'` on iOS, an API level on Android). */
export function majorVersion(version: string | number): number {
  const major = typeof version === 'number' ? Math.trunc(version) : Number.parseInt(version, 10)
  return Number.isFinite(major) ? major : 0
}
