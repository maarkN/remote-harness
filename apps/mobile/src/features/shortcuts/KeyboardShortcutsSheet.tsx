import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Platform, View } from 'react-native'
import { makeStyles, space } from '@/core/theme'
import { Sheet, Text } from '@/ui'
import { shortcutSheet } from './logic'
import { setShortcutsSheetOpen, useShortcutsStore } from './store'

/** The ⌘/ sheet: every keyboard shortcut, by group. Esc (or ⌘/ again) closes it. */
export function KeyboardShortcutsSheet() {
  const { t } = useTranslation()
  const styles = useStyles()
  const open = useShortcutsStore((s) => s.sheetOpen)
  const groups = useMemo(() => shortcutSheet(t), [t])
  const close = () => setShortcutsSheetOpen(false)

  return (
    <Sheet
      visible={open}
      onClose={close}
      title={t('shortcuts.title')}
      header={
        <Text size="xs" color="textMuted">
          {/* No other platform's name on iOS (App Review 2.3.10, #724). */}
          {t(Platform.OS === 'android' ? 'shortcuts.hintAndroid' : 'shortcuts.hint')}
        </Text>
      }
    >
      {groups.map((group) => (
        <View key={group.title} style={styles.group}>
          <Text size="xs" weight="bold" color="textMuted">
            {group.title.toUpperCase()}
          </Text>
          {group.items.map((item) => (
            <View
              key={item.keys}
              style={styles.row}
              accessible
              accessibilityLabel={`${item.keys}, ${item.label}`}
            >
              <Text size="sm" weight="bold" color="accentText" style={styles.keys}>
                {item.keys}
              </Text>
              <Text size="sm" style={styles.label}>
                {item.label}
              </Text>
            </View>
          ))}
        </View>
      ))}
    </Sheet>
  )
}

const useStyles = makeStyles(() => ({
  group: { gap: space.sm },
  row: { flexDirection: 'row', alignItems: 'baseline', gap: space.md },
  keys: { width: 96 },
  label: { flex: 1 },
}))
