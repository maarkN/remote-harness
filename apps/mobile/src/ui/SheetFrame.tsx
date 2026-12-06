import type { ReactNode } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import { noPointer, Pressable } from './Pressable'

/**
 * Backdrop and container of a sheet drawn in a `Modal` (#643). The backdrop that closes it on tap is
 * a sibling behind the sheet, hidden from screen readers — never its parent: a touchable is one
 * accessibility element that hides its children, so a sheet nested in a pressable backdrop reads as
 * a single "close" button with VoiceOver. A tap inside the sheet never reaches the backdrop, and a
 * drag that starts in the sheet stays with its scroll view. The sheet is modal for VoiceOver and the
 * escape gesture (two-finger scrub) closes it like a tap outside. Without `onClose` (e.g. while the
 * sheet is busy) neither closes it.
 */
export function SheetFrame({
  onClose,
  style,
  sheetStyle,
  children,
  accessibilityLabel,
}: {
  onClose?: () => void
  /** The backdrop: fills the modal, dims it and places the sheet (at the bottom, centered…). */
  style: StyleProp<ViewStyle>
  sheetStyle: StyleProp<ViewStyle>
  children: ReactNode
  accessibilityLabel?: string
}) {
  return (
    <View style={style}>
      <Pressable
        style={[StyleSheet.absoluteFill, noPointer]}
        accessible={false}
        importantForAccessibility="no"
        disabled={!onClose}
        onPress={onClose}
      />
      <View
        accessibilityViewIsModal
        accessibilityLabel={accessibilityLabel}
        onAccessibilityEscape={onClose}
        style={sheetStyle}
      >
        {children}
      </View>
    </View>
  )
}
