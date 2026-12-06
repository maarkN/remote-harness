import { useTranslation } from 'react-i18next'
import { StyleSheet, View } from 'react-native'
import { useConnectionStore } from '@/core/connection'
import { space } from '@/core/theme'
import { Badge, Card, Heading, Text } from '@/ui'
import { useMachineName } from './machine-store'
import { machineMeta } from './summary'

/**
 * Settings → Computer: the active computer's connection — the status pill, its name and one line
 * with the address, the Remote Harness version and the protocol. Renaming and forgetting live in
 * one place, the Computers list below (#661).
 */
export function MachineCard() {
  const { t } = useTranslation()
  const credentials = useConnectionStore((s) => s.credentials)
  const hello = useConnectionStore((s) => s.hello)
  const status = useConnectionStore((s) => s.status)
  const path = useConnectionStore((s) => s.path)
  const name = useMachineName()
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
        <Text size="lg" weight="bold" numberOfLines={1}>
          {name ?? hello?.host ?? '—'}
        </Text>
        {meta ? (
          <Text size="xs" color="textMuted" selectable>
            {meta}
          </Text>
        ) : null}
      </View>
    </Card>
  )
}

const layout = StyleSheet.create({
  gap: { gap: space.sm },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: space.sm },
})
