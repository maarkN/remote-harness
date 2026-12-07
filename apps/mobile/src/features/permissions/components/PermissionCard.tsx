import type { PermissionRequestInfo } from '@remote-harness/protocol'
import { ShieldAlert } from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { ScrollView, View } from 'react-native'
import { makeStyles, radius, space, useTheme } from '@/core/theme'
import { formatElapsed } from '@/core/utils/time'
import { useNow } from '@/core/utils/use-now'
import { Button, Heading, Text } from '@/ui'
import { describePermission, permissionTimer } from '../describe'
import { useAnswersLayout } from '../use-answers-layout'

type Props = {
  request: PermissionRequestInfo
  busy: boolean
  onAllow: () => void
  onAlways: () => void
  onDeny: () => void
}

/**
 * Agent-neutral permission card: shield · `Tool(arguments)` · time waiting (red when about to
 * expire), the detail label and box, then Deny / Always / Allow (stacked in large text mode or when
 * they don't fit in a row). The strip, the tray and the lock screen show the same content in the same
 * order. Agents that take no rules (`rules: false`) get no Always, and a note saying so.
 */
export function PermissionCard({ request, busy, onAllow, onAlways, onDeny }: Props) {
  const { t } = useTranslation()
  const { colors } = useTheme()
  const styles = useStyles()
  const d = describePermission(request, t)
  const now = useNow(1_000)
  const timer = permissionTimer(request.createdAt, request.expiresAt, now)
  // Large text (#645), or a row too narrow for the labels: the answers stack at full width so each
  // label reads in full.
  const answers = [
    t('permissions.deny'),
    ...(request.rules ? [t('permissions.always')] : []),
    t('permissions.allow'),
  ]
  const { stacked, onLayout } = useAnswersLayout(answers)
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <ShieldAlert size={16} color={colors.accentText} />
        <Heading color="accentText" style={styles.flex} numberOfLines={1}>
          {d.title}
        </Heading>
        <Text size="xs" color={timer.urgent ? 'danger' : 'textMuted'}>
          {formatElapsed(timer.elapsedMs)}
        </Text>
      </View>
      <Text size="xs" color="textMuted">
        {d.detailLabel}
      </Text>
      <ScrollView style={styles.detail} nestedScrollEnabled>
        <Text size="sm" selectable>
          {d.detail}
        </Text>
      </ScrollView>
      {request.rules ? null : (
        <Text size="xs" color="textMuted">
          {t('permissions.noRules')}
        </Text>
      )}
      <View style={stacked ? styles.stacked : styles.actions} onLayout={onLayout}>
        <Button
          label={t('permissions.deny')}
          variant="danger"
          compact
          tall
          flex={!stacked}
          disabled={busy}
          onPress={onDeny}
        />
        {request.rules ? (
          <Button
            label={t('permissions.always')}
            compact
            tall
            flex={!stacked}
            disabled={busy}
            onPress={onAlways}
          />
        ) : null}
        <Button
          label={t('permissions.allow')}
          variant="success"
          compact
          tall
          flex={!stacked}
          loading={busy}
          onPress={onAllow}
        />
      </View>
    </View>
  )
}

const useStyles = makeStyles((theme) => ({
  card: {
    margin: space.sm,
    padding: space.md,
    gap: space.xs,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.accent,
    backgroundColor: theme.colors.surface,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  flex: { flex: 1 },
  detail: {
    maxHeight: 120,
    backgroundColor: theme.colors.background,
    borderRadius: radius.sm,
    padding: space.sm,
  },
  actions: { flexDirection: 'row', gap: space.md, marginTop: space.sm },
  stacked: { gap: space.md, marginTop: space.sm },
}))
