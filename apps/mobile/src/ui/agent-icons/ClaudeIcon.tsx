import Svg, { Path } from 'react-native-svg'
import { CLAUDE_PATH, CLAUDE_STROKE_WIDTH } from './paths'
import type { AgentIconProps } from './types'

/** Placeholder mark for Claude Code — three crossing strokes, not Anthropic's spark (see README). */
export function ClaudeIcon({ size, color }: AgentIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
      <Path
        d={CLAUDE_PATH}
        stroke={color}
        strokeWidth={CLAUDE_STROKE_WIDTH}
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  )
}
