import { router } from 'expo-router'
import { Check, Monitor, Plus } from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { Pressable } from 'react-native'
import { computerName, useConnectionStore } from '@/core/connection'
import { makeStyles, radius, space, useTheme } from '@/core/theme'
import { Sheet, Text } from '@/ui'

/** The paired computers: pick the one to connect to, or add another (the pairing screen). */
export function ComputerSwitcherSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { t } = useTranslation()
  const { colors } = useTheme()
  const styles = useStyles()
  const paired = useConnectionStore((s) => s.computers)
  const computers = paired.map((c) => ({ id: c.daemonId, name: computerName(c) }))
  const activeId = useConnectionStore((s) => s.activeId)
  const selectComputer = useConnectionStore((s) => s.selectComputer)
  return (
    <Sheet visible={visible} onClose={onClose} title={t('computers.switchTitle')} contentStyle={styles.list}>
      {computers.map((computer) => {
        const active = computer.id === activeId
        return (
          <Pressable
            key={computer.id}
            accessibilityRole="menuitem"
            accessibilityState={{ selected: active }}
            onPress={() => {
              onClose()
              void selectComputer(computer.id)
            }}
            style={({ pressed }) => [styles.item, pressed && styles.pressed]}
          >
            <Monitor size={18} color={active ? colors.accentText : colors.textMuted} />
            <Text color={active ? 'accentText' : 'text'} numberOfLines={1} style={styles.text}>
              {computer.name}
            </Text>
            {active ? <Check size={18} color={colors.accentText} /> : null}
          </Pressable>
        )
      })}
      <Pressable
        accessibilityRole="menuitem"
        onPress={() => {
          onClose()
          router.push('/pair')
        }}
        style={({ pressed }) => [styles.item, pressed && styles.pressed]}
      >
        <Plus size={18} color={colors.textMuted} />
        <Text style={styles.text}>{t('computers.add')}</Text>
      </Pressable>
    </Sheet>
  )
}

const useStyles = makeStyles((theme) => ({
  // With the rows' own padding, their icons line up with the title.
  list: { gap: space.xxs, paddingHorizontal: space.lg },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingVertical: space.md,
    paddingHorizontal: space.sm,
    borderRadius: radius.md,
  },
  pressed: { backgroundColor: theme.colors.surfaceRaised },
  text: { flex: 1 },
}))
