/** The props of a pressable that decide its pointer effect (a subset of `PressableProps`). */
export type PointerProps = {
  disabled?: boolean | null | undefined
  onPress?: unknown
  onPressIn?: unknown
}

/**
 * Whether a pressable shows the system pointer effect on iPadOS (#668): it is enabled and acts on a
 * tap, or on a press for a press-and-hold button. Content that only reacts to a long press does not;
 * a backdrop opts out in its own style (`cursor: 'auto'`).
 */
export function hasPointer({ disabled, onPress, onPressIn }: PointerProps): boolean {
  return disabled !== true && (onPress != null || onPressIn != null)
}
