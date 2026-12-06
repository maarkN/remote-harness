import { router } from 'expo-router'
import { Pencil } from 'lucide-react-native'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert, StyleSheet, TextInput, View } from 'react-native'
import { useConnectionStore } from '@/core/connection'
import { fontSize, makeStyles, radius, space, useTheme } from '@/core/theme'
import { Badge, Button, Card, Heading, IconButton, Sheet, Text } from '@/ui'
import { clearCommandRecents } from '../autocomplete/recents-store'
import { clearAllDrafts } from '../drafts/persistence'
import { setMachineAlias, useMachineAlias, useMachineName } from './machine-store'
import { machineMeta } from './summary'

/**
 * Settings → Machine: the connection pill, the name (alias or hostname, editable), one line with
 * address, daemon version and protocol, and Forget this machine.
 */
export function MachineCard() {
  const { t } = useTranslation()
  const { colors } = useTheme()
  const styles = useStyles()
  const credentials = useConnectionStore((s) => s.credentials)
  const hello = useConnectionStore((s) => s.hello)
  const status = useConnectionStore((s) => s.status)
  const forgetComputer = useConnectionStore((s) => s.forgetComputer)
  const path = useConnectionStore((s) => s.path)
  // The demo computer is left with the Demo card, and its name is the demo's.
  const demo = useConnectionStore((s) => s.demo)
  const name = useMachineName()
  const alias = useMachineAlias()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')
  const meta = [
    machineMeta(
      {
        host: path === 'relay' ? credentials?.relay : credentials?.addresses[0],
        daemonVersion: hello?.daemonVersion,
        protocolVersion: hello?.protocolVersion,
      },
      t,
    ),
    path ? t(`connection.path.${path}`) : null,
  ]
    .filter(Boolean)
    .join(' · ')

  const forget = () => {
    // The last computer also takes this phone's drafts and recent commands: say so first (#659).
    const lastOne = useConnectionStore.getState().computers.length <= 1
    Alert.alert(t('settings.forgetTitle'), t(lastOne ? 'settings.forgetLastBody' : 'settings.forgetBody'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('settings.forget'),
        style: 'destructive',
        onPress: async () => {
          const active = useConnectionStore.getState().activeId
          if (!active) return
          const last = useConnectionStore.getState().computers.length <= 1
          await forgetComputer(active)
          // Drafts and recents are not kept per computer: they go with the last one.
          if (last) {
            await clearAllDrafts()
            await clearCommandRecents()
            router.replace('/pair')
          }
        },
      },
    ])
  }

  return (
    <Card>
      <View style={layout.gap}>
        <View style={layout.between}>
          <Heading>{t('settings.machine')}</Heading>
          <Badge
            label={t(`connection.status.${status}`)}
            tone={status === 'open' ? 'success' : 'warning'}
            dot
          />
        </View>
        <View style={layout.between}>
          <Text size="lg" weight="bold" numberOfLines={1} style={layout.flex}>
            {name ?? hello?.host ?? '—'}
          </Text>
          {demo ? null : (
            <IconButton
              icon={Pencil}
              size={16}
              label={t('settings.editName')}
              onPress={() => {
                setDraft(alias ?? '')
                setEditing(true)
              }}
            />
          )}
        </View>
        {meta ? (
          <Text size="xs" color="textMuted" selectable>
            {meta}
          </Text>
        ) : null}
        {demo ? null : (
          <Button label={t('settings.forgetButton')} variant="danger" compact onPress={forget} />
        )}
      </View>
      <Sheet
        visible={editing}
        onClose={() => setEditing(false)}
        title={t('settings.nameTitle')}
        header={
          <Text size="xs" color="textMuted">
            {t('settings.nameHint', { host: hello?.host ?? '—' })}
          </Text>
        }
        footer={
          <View style={layout.actions}>
            <Button label={t('common.cancel')} variant="ghost" onPress={() => setEditing(false)} />
            <Button
              label={t('settings.save')}
              variant="primary"
              onPress={() => {
                void setMachineAlias(draft)
                setEditing(false)
              }}
            />
          </View>
        }
      >
        <TextInput
          value={draft}
          onChangeText={setDraft}
          autoFocus
          autoCorrect={false}
          placeholder={hello?.host ?? ''}
          placeholderTextColor={colors.textMuted}
          style={styles.input}
        />
      </Sheet>
    </Card>
  )
}

const layout = StyleSheet.create({
  gap: { gap: space.sm },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: space.sm },
  flex: { flex: 1 },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: space.sm },
})

const useStyles = makeStyles((theme) => ({
  input: {
    padding: space.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.background,
    color: theme.colors.text,
    fontFamily: theme.fonts.regular,
    fontSize: fontSize.md,
  },
}))
