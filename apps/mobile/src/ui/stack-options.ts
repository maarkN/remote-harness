import { Platform } from 'react-native'
import { majorVersion } from '@/core/platform/platform'
import { fontSize, type Theme } from '@/core/theme'

/**
 * Native stack header and content colors of the current theme (shared by every navigator). On iOS
 * the bar paints no color of its own (#652): it shows the system material, which follows the
 * theme's light or dark scheme (`Appearance.setColorScheme`). iOS 26 draws it with Liquid Glass;
 * older versions get the chrome material blur. Android keeps the theme background.
 */
export function stackScreenOptions(theme: Theme) {
  const ios = Platform.OS === 'ios'
  return {
    headerStyle: { backgroundColor: ios ? 'transparent' : theme.colors.background },
    ...(ios && majorVersion(Platform.Version) < 26
      ? { headerBlurEffect: 'systemChromeMaterial' as const }
      : {}),
    headerTintColor: theme.colors.text,
    // iOS draws the navigation title at the body size (#645).
    headerTitleStyle: { fontFamily: theme.fonts.bold, fontSize: fontSize.md },
    headerLargeTitleStyle: { fontFamily: theme.fonts.bold, color: theme.colors.text },
    headerShadowVisible: false,
    contentStyle: { backgroundColor: theme.colors.background },
    headerBackButtonDisplayMode: 'minimal' as const,
  }
}
