import type { Profile } from '@remote-harness/protocol'
import { readableTextColor, useTheme } from '@/core/theme'
import { Text } from './Text'

/**
 * The profile's name in its own color, darkened or lightened just enough to read at 3:1 (bold) on
 * the theme's surfaces (#644); muted when the profile has no hex color.
 */
export function ProfileTag({ profile }: { profile: Pick<Profile, 'name' | 'color'> }) {
  const { colors } = useTheme()
  return (
    <Text
      size="xs"
      weight="bold"
      numberOfLines={1}
      style={{ color: readableTextColor(profile.color, colors, true) ?? colors.textMuted }}
    >
      {profile.name}
    </Text>
  )
}
