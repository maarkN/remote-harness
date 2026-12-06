import type { Ref } from 'react'
import { Pressable as NativePressable, type PressableProps, type View, type ViewStyle } from 'react-native'
import { hasPointer } from './pointer'

/** React Native maps it to the system hover effect on iOS 17+, shaped to the view's corners. */
const POINTER: ViewStyle = { cursor: 'pointer' }

/** A backdrop's style: a tap there closes what is over it, but it is no control to highlight. */
export const noPointer: ViewStyle = { cursor: 'auto' }

/**
 * React Native's `Pressable` with the system pointer effect (#668): on iPadOS with a trackpad or mouse,
 * every control that acts on a tap is highlighted under the pointer, like a system button (see
 * `hasPointer`). The caller's style comes after it, so a backdrop opts out with `noPointer`. The
 * whole app uses this one: a test fails on a `Pressable` imported from `react-native` anywhere else.
 */
export function Pressable({ style, ref, ...props }: PressableProps & { ref?: Ref<View> }) {
  const pointer = hasPointer(props) ? POINTER : null
  return (
    <NativePressable
      ref={ref}
      {...props}
      style={typeof style === 'function' ? (state) => [pointer, style(state)] : [pointer, style]}
    />
  )
}
