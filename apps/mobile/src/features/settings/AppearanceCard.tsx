import { Check, ChevronRight } from 'lucide-react-native'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { StyleSheet, View } from 'react-native'
import {
  FAMILY_THEMES,
  makeStyles,
  radius,
  setThemePreference,
  space,
  THEMES,
  useTheme,
  useThemeStore,
} from '@/core/theme'
import { Card, Pressable, Sheet, Text } from '@/ui'
import { type ThemeRow, themeRowDetail, themeRowLabel, themeRows } from './theme-picker'

/**
 * Settings → Appearance: a select row naming the theme family and the half on screen, opening a sheet
 * with the three families (#667: the phone's appearance picks the half). The session list's density
 * lives with the list, in its filters (#660).
 */
export function AppearanceCard() {
  const { t } = useTranslation()
  const preference = useThemeStore((s) => s.preference)
  const system = useThemeStore((s) => s.system)
  const [open, setOpen] = useState(false)
  const rowLabel = themeRowLabel(preference, t)
  const detail = themeRowDetail(preference, system, t)
  return (
    <Card>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${rowLabel}, ${detail}`}
        onPress={() => setOpen(true)}
        style={({ pressed }) => [layout.row, pressed && layout.pressed]}
      >
        <View style={layout.flex}>
          <Text weight="bold">{rowLabel}</Text>
          <Text size="xs" color="textMuted">
            {detail}
          </Text>
        </View>
        <ThemeRowChevron />
      </Pressable>
      <ThemePickerSheet visible={open} onClose={() => setOpen(false)} />
    </Card>
  )
}

function ThemeRowChevron() {
  const { colors } = useTheme()
  return <ChevronRight size={16} color={colors.textDim} />
}

function ThemePickerSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { t } = useTranslation()
  const preference = useThemeStore((s) => s.preference)
  const rows = themeRows(preference, t)
  return (
    <Sheet visible={visible} onClose={onClose} title={t('settings.themeTitle')} contentStyle={layout.list}>
      {rows.map((row) => (
        <ThemeOptionRow key={row.family} row={row} onPress={() => void setThemePreference(row.family)} />
      ))}
    </Sheet>
  )
}

function ThemeOptionRow({ row, onPress }: { row: ThemeRow; onPress: () => void }) {
  const { colors } = useTheme()
  const styles = useStyles()
  // Both halves side by side: the phone's appearance picks one.
  const previews = [THEMES[FAMILY_THEMES[row.family].dark], THEMES[FAMILY_THEMES[row.family].light]]
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected: row.selected }}
      accessibilityLabel={`${row.label}, ${row.halves}`}
      onPress={onPress}
      style={({ pressed }) => [styles.optionRow, pressed && layout.pressed]}
    >
      <View style={styles.swatch}>
        <View style={layout.preview}>
          {previews.map((theme) => (
            <View key={theme.name} style={[layout.half, { backgroundColor: theme.colors.background }]}>
              <View style={[layout.bar, layout.accentBar, { backgroundColor: theme.colors.accent }]} />
              <View style={[layout.bar, layout.textBar, { backgroundColor: theme.colors.text }]} />
              <View style={[layout.bar, layout.borderBar, { backgroundColor: theme.colors.borderStrong }]} />
            </View>
          ))}
        </View>
      </View>
      <View style={layout.flex}>
        <Text weight={row.selected ? 'bold' : 'regular'}>{row.label}</Text>
        <Text size="xs" color="textMuted">
          {row.halves}
        </Text>
      </View>
      {row.selected ? <Check size={18} color={colors.accentText} /> : null}
    </Pressable>
  )
}

const layout = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  pressed: { opacity: 0.7 },
  list: { gap: space.xs },
  preview: { height: 40, flexDirection: 'row' },
  half: { flex: 1, paddingHorizontal: 6, gap: 3, justifyContent: 'center' },
  bar: { height: 5, borderRadius: 2 },
  accentBar: { width: '40%' },
  textBar: { width: '70%' },
  borderBar: { width: '55%' },
})

const useStyles = makeStyles((theme) => ({
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingVertical: space.sm,
    paddingHorizontal: space.xs,
    borderRadius: radius.md,
  },
  swatch: {
    width: 72,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    overflow: 'hidden',
  },
}))
