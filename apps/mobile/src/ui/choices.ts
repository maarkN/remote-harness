import * as Haptics from 'expo-haptics'
import { ActionSheetIOS, Alert, findNodeHandle, type GestureResponderEvent, Platform } from 'react-native'
import type { Theme } from '@/core/theme'

/**
 * The view a press landed on, to anchor a menu to it on iPad (#651). Only a view the press handler
 * belongs to (a `Pressable`): a nested text has no view of its own to point at.
 */
export function pressAnchor(event: GestureResponderEvent | undefined): number | undefined {
  const target = event?.currentTarget
  if (!target || typeof target !== 'object') return undefined
  // A host instance (the pressable's view); `findNodeHandle` takes it at runtime, its types predate it.
  return findNodeHandle(target as unknown as Parameters<typeof findNodeHandle>[0]) ?? undefined
}

export type Choice = { label: string; onPress: () => void; destructive?: boolean }

/**
 * Offers the choices that follow an action the user just took (#655): the native action sheet on
 * iOS, pointing at `anchor` on iPad (HIG `alerts.md`: "Use an action sheet — not an alert — to
 * offer choices related to an intentional action"); a dialog with the same choices on Android.
 * `onCancel` runs when it is dismissed without a choice.
 */
export function showChoices({
  title,
  message,
  choices,
  cancelLabel,
  onCancel,
  anchor,
  theme,
}: {
  title?: string
  message?: string
  choices: readonly Choice[]
  cancelLabel: string
  onCancel?: () => void
  anchor?: number
  theme: Theme
}): void {
  if (Platform.OS === 'ios') {
    void Haptics.selectionAsync().catch(() => undefined)
    const destructive = choices.findIndex((choice) => choice.destructive)
    ActionSheetIOS.showActionSheetWithOptions(
      {
        ...(title ? { title } : {}),
        ...(message ? { message } : {}),
        options: [...choices.map((choice) => choice.label), cancelLabel],
        cancelButtonIndex: choices.length,
        ...(destructive >= 0 ? { destructiveButtonIndex: destructive } : {}),
        anchor,
        userInterfaceStyle: theme.scheme,
        tintColor: theme.colors.accentText,
      },
      (index) => {
        const choice = choices[index]
        if (choice) choice.onPress()
        else onCancel?.()
      },
    )
    return
  }
  Alert.alert(
    title ?? '',
    message,
    [
      { text: cancelLabel, style: 'cancel', ...(onCancel ? { onPress: onCancel } : {}) },
      ...choices.map((choice) => ({
        text: choice.label,
        onPress: choice.onPress,
        ...(choice.destructive ? { style: 'destructive' as const } : {}),
      })),
    ],
    { cancelable: true, ...(onCancel ? { onDismiss: onCancel } : {}) },
  )
}
