import { useState } from 'react'
import { type LayoutChangeEvent, useWindowDimensions } from 'react-native'
import { useLargeText } from '@/core/theme'
import { answersFit } from './answers'

/**
 * Whether the answers stack at full width: in large text mode (#645), and wherever the row is too
 * narrow for its labels (the iPad sidebar in Portuguese and Spanish). Put `onLayout` on the view
 * that holds the answers; it is as wide stacked as in a row, so the choice never flips back.
 */
export function useAnswersLayout(labels: readonly string[]): {
  stacked: boolean
  onLayout: (event: LayoutChangeEvent) => void
} {
  const largeText = useLargeText()
  const { fontScale } = useWindowDimensions()
  const [width, setWidth] = useState(0)
  return {
    stacked: largeText || !answersFit(width, labels, fontScale),
    onLayout: (event) => setWidth(event.nativeEvent.layout.width),
  }
}
