import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { makeStyles, space } from '@/core/theme'
import { Button, Sheet, Text } from '@/ui'

/**
 * A sheet that shows what an action will do before it runs, and why it failed (inline, over its
 * actions: #655) when it did.
 */
export function ConfirmSheet({
  visible,
  title,
  confirmLabel,
  confirmDisabled,
  busy,
  error,
  onConfirm,
  onClose,
  children,
}: {
  visible: boolean
  title: string
  confirmLabel: string
  confirmDisabled?: boolean
  busy?: boolean
  error?: string | null
  onConfirm: () => void
  onClose: () => void
  children: ReactNode
}) {
  const { t } = useTranslation()
  const styles = useStyles()
  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      title={title}
      contentStyle={styles.body}
      footer={
        <View style={styles.footer}>
          {error ? (
            <Text size="sm" color="danger" accessibilityLiveRegion="polite">
              {error}
            </Text>
          ) : null}
          <View style={styles.actions}>
            <Button label={t('common.cancel')} variant="ghost" onPress={onClose} />
            <Button
              label={busy ? t('changes.working') : confirmLabel}
              variant="primary"
              disabled={confirmDisabled || busy}
              onPress={onConfirm}
            />
          </View>
        </View>
      }
    >
      {children}
    </Sheet>
  )
}

/** A label and value line of a confirmation (branch, remote). */
export function ConfirmRow({ label, value }: { label: string; value: string }) {
  const styles = useStyles()
  return (
    <View style={styles.row}>
      <Text size="xs" color="textMuted">
        {label}
      </Text>
      <Text size="sm" selectable numberOfLines={2} style={styles.flex}>
        {value}
      </Text>
    </View>
  )
}

const useStyles = makeStyles(() => ({
  body: { gap: space.sm },
  footer: { gap: space.sm },
  row: { flexDirection: 'row', alignItems: 'baseline', gap: space.sm },
  flex: { flex: 1, textAlign: 'right' },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: space.sm },
}))
