import { Host, Menu, Picker, RNHostView, Text } from '@expo/ui/swift-ui'
import { disabled as disabledModifier, pickerStyle, tag } from '@expo/ui/swift-ui/modifiers'
import type { ReactElement } from 'react'
import { View } from 'react-native'
import { useTheme } from '@/core/theme'

export type PopupOption<T extends string> = { value: T; label: string }

/**
 * iOS pop-up button (#651): tapping `children` (a plain view, not a pressable) opens the system menu
 * with the mutually exclusive `options`, a checkmark on `selected`. HIG `pop-up-buttons.md`. iOS
 * only: callers keep their own picker on Android.
 */
export function PopupMenu<T extends string>({
  title,
  options,
  selected,
  onSelect,
  disabled = false,
  hitSlop = 0,
  children,
}: {
  /** Heads the options inside the menu. */
  title: string
  options: readonly PopupOption<T>[]
  selected: T | null
  onSelect: (value: T) => void
  disabled?: boolean
  /** Touch area around the button, as a `Pressable`'s `hitSlop` (it does not move the layout). */
  hitSlop?: number
  /** What the button looks like; carries the accessibility label. */
  children: ReactElement
}) {
  const theme = useTheme()
  return (
    <Host matchContents colorScheme={theme.scheme} style={{ margin: -hitSlop }}>
      <Menu
        label={
          <RNHostView matchContents>
            <View style={{ padding: hitSlop }}>{children}</View>
          </RNHostView>
        }
        modifiers={[disabledModifier(disabled)]}
      >
        <Picker
          label={title}
          selection={selected ?? ''}
          onSelectionChange={(value: string) => {
            const option = options.find((o) => o.value === value)
            if (option) onSelect(option.value)
          }}
          modifiers={[pickerStyle('inline')]}
        >
          {options.map((option) => (
            <Text key={option.value} modifiers={[tag(option.value)]}>
              {option.label}
            </Text>
          ))}
        </Picker>
      </Menu>
    </Host>
  )
}
