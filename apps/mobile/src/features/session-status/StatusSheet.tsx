import type { AccountLimits, SessionStatus } from '@remote-harness/protocol'
import { ChevronRight } from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { Pressable, StyleSheet, View } from 'react-native'
import { makeStyles, radius, space, useTheme } from '@/core/theme'
import { Sheet, Text } from '@/ui'
import { activeWindow, formatPercent, formatReset, formatTokens, LEVEL_COLORS, statusLevel } from './logic'

type Row = { key: string; label: string; value: string; percent: number | null }

/**
 * Details of the status bar: tokens in use and when each limit resets. With `onDetails`, a last row
 * leads to the Session details sheet (it opens once this one is gone, `ui/sheet-queue.ts`).
 */
export function StatusSheet({
  visible,
  status,
  limits,
  onClose,
  onDetails,
}: {
  visible: boolean
  status: SessionStatus | null
  limits: AccountLimits | undefined
  onClose: () => void
  onDetails?: () => void
}) {
  const { t, i18n } = useTranslation()
  const { colors } = useTheme()
  const styles = useStyles()
  const now = Date.now()
  const rows: Row[] = []
  if (status?.model)
    rows.push({ key: 'model', label: t('sessionStatus.labels.model'), value: status.model, percent: null })
  if (status?.effort)
    rows.push({ key: 'effort', label: t('sessionStatus.labels.effort'), value: status.effort, percent: null })
  if (status?.context) {
    const { usedTokens, size, percent } = status.context
    rows.push({
      key: 'context',
      label: t('sessionStatus.labels.context'),
      value: t('sessionStatus.contextValue', {
        used: formatTokens(usedTokens),
        size: formatTokens(size),
        percent: formatPercent(percent),
      }),
      percent,
    })
  }
  for (const key of ['fiveHour', 'sevenDay'] as const) {
    const window = activeWindow(limits?.[key], now)
    if (!window) continue
    rows.push({
      key,
      label: t(`sessionStatus.labels.${key}`),
      value: t('sessionStatus.limitValue', {
        percent: formatPercent(window.percent),
        time: formatReset(window.resetsAt, now, i18n.language),
      }),
      percent: window.percent,
    })
  }

  return (
    <Sheet visible={visible} onClose={onClose} title={t('sessionStatus.title')} contentStyle={styles.content}>
      <View style={styles.list}>
        {rows.map((row) => (
          <View key={row.key} style={styles.row}>
            <Text size="xs" color="textMuted">
              {row.label}
            </Text>
            <Text
              size="sm"
              color={row.percent === null ? 'text' : LEVEL_COLORS[statusLevel(row.percent)]}
              selectable
            >
              {row.value}
            </Text>
          </View>
        ))}
      </View>
      {onDetails ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('sessionStatus.details')}
          accessibilityHint={t('sessionStatus.detailsHint')}
          onPress={onDetails}
          style={({ pressed }) => [styles.detailsRow, pressed && styles.pressed]}
        >
          <View style={styles.detailsText}>
            <Text size="sm">{t('sessionStatus.details')}</Text>
            <Text size="xs" color="textMuted">
              {t('sessionStatus.detailsHint')}
            </Text>
          </View>
          <ChevronRight size={16} color={colors.textDim} />
        </Pressable>
      ) : null}
    </Sheet>
  )
}

const useStyles = makeStyles((theme) => ({
  content: { gap: space.sm },
  list: { paddingVertical: space.sm },
  row: {
    gap: space.xxs,
    paddingVertical: space.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.border,
  },
  detailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    minHeight: 44,
    paddingVertical: space.xs,
    borderRadius: radius.md,
  },
  detailsText: { flex: 1, gap: space.xxs },
  pressed: { opacity: 0.7 },
}))
