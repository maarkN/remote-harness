import { Alert, Linking } from 'react-native'
import type { TFunction } from '@/core/i18n/create'

/**
 * A permission the system can no longer ask for: says so with a button straight to the app's
 * settings, instead of describing where they are (HIG `writing.md`, #656).
 */
export function alertPermissionDenied(t: TFunction, message: string): void {
  Alert.alert(message, undefined, [
    { text: t('common.cancel'), style: 'cancel' },
    { text: t('common.openSettings'), onPress: () => void Linking.openSettings() },
  ])
}
