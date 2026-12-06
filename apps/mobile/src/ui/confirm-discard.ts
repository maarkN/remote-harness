import { ActionSheetIOS, Alert, Platform } from 'react-native'
import type { TFunction } from '@/core/i18n'
import type { Theme } from '@/core/theme'

/**
 * Asks before closing a form with unsaved text (#650, HIG `modality.md`): Discard Changes
 * (destructive) or Keep Editing. iOS shows the system action sheet, Android an alert.
 */
export function confirmDiscard(t: TFunction, theme: Theme, onDiscard: () => void): void {
  if (Platform.OS === 'ios') {
    ActionSheetIOS.showActionSheetWithOptions(
      {
        options: [t('common.discardChanges'), t('common.keepEditing')],
        destructiveButtonIndex: 0,
        cancelButtonIndex: 1,
        userInterfaceStyle: theme.scheme,
        tintColor: theme.colors.accentText,
      },
      (index) => {
        if (index === 0) onDiscard()
      },
    )
    return
  }
  Alert.alert(t('common.discardTitle'), undefined, [
    { text: t('common.keepEditing'), style: 'cancel' },
    { text: t('common.discardChanges'), style: 'destructive', onPress: onDiscard },
  ])
}
