import { useId } from 'react'
import Svg, { Circle, G, Mask, Path, Rect } from 'react-native-svg'

/**
 * An hourglass with a clock in its lower corner (#667): a session waiting for the user. Drawn like a
 * lucide icon (24 box, round strokes), with the hourglass cut around the filled clock, whose hands
 * are cut out of it; lucide has no such icon.
 */
export function HourglassClock({
  size = 24,
  color = 'currentColor',
  strokeWidth = 2,
}: {
  size?: number
  color?: string
  strokeWidth?: number
}) {
  // Mask ids are document-wide in SVG: one per drawn icon (`useId` has colons a url() rejects).
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const glass = `hourglass-${id}`
  const hands = `hands-${id}`
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Mask id={glass} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
        <Rect width="24" height="24" fill="white" />
        <Circle cx="17.5" cy="17.5" r="6.8" fill="black" />
      </Mask>
      <Mask id={hands} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
        <Rect width="24" height="24" fill="white" />
        <Path
          d="M17.5 14.9v2.9h2.2"
          stroke="black"
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Mask>
      <G
        mask={`url(#${glass})`}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <Path d="M4 2.5h13" />
        <Path d="M4 21.5h13" />
        <Path d="M6 2.5v3.6a2 2 0 0 0 .6 1.4l3.9 4-3.9 4a2 2 0 0 0-.6 1.4v4.6" />
        <Path d="M15 2.5v3.6a2 2 0 0 1-.6 1.4l-3.9 4 3.9 4a2 2 0 0 1 .6 1.4v4.6" />
      </G>
      <Circle cx="17.5" cy="17.5" r="5.2" fill={color} mask={`url(#${hands})`} />
    </Svg>
  )
}
