import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Platform } from 'react-native'
import { keys, setKeyCommandTitles } from '@/core/keyboard/key-commands'
import { keyCommandTitles } from './logic'

/**
 * Gives the app's key commands their translated titles, so iPadOS lists them while ⌘ is held and in
 * its menu bar (#654); again whenever the app language changes. iOS only: Android has no such list
 * here, and its native side matches commands by every field they were registered with.
 */
export function useKeyCommandTitles(): void {
  const { t } = useTranslation()
  useEffect(() => {
    if (Platform.OS !== 'ios') return
    setKeyCommandTitles(
      keyCommandTitles(t, {
        command: keys.keyModifierCommand,
        shift: keys.keyModifierShift,
        controlCommand: keys.keyModifierControlCommand as number | undefined,
        optionCommand: keys.keyModifierOptionCommand as number | undefined,
        up: keys.keyInputUpArrow,
        down: keys.keyInputDownArrow,
        enter: keys.keyInputEnter,
      }),
    )
  }, [t])
}
