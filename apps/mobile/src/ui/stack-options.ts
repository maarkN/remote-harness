import { fontSize, fonts, type Theme } from '@/core/theme'

/** Native stack header and content colors of the current theme (shared by every navigator). */
export function stackScreenOptions(theme: Theme) {
  return {
    headerStyle: { backgroundColor: theme.colors.background },
    headerTintColor: theme.colors.text,
    // iOS draws the navigation title at the body size (#645).
    headerTitleStyle: { fontFamily: fonts.bold, fontSize: fontSize.md },
    headerShadowVisible: false,
    contentStyle: { backgroundColor: theme.colors.background },
    headerBackButtonDisplayMode: 'minimal' as const,
  }
}
