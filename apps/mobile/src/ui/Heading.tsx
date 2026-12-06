import { Text, type TextProps } from './Text'

/**
 * The title of a card or sheet: bold text announced as a heading, so VoiceOver and TalkBack users
 * can jump between sections (#647).
 */
export function Heading(props: Omit<TextProps, 'weight' | 'accessibilityRole'>) {
  return <Text weight="bold" accessibilityRole="header" {...props} />
}
