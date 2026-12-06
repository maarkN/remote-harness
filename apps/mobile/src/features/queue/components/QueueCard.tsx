import type { QueuedMessage } from '@remote-harness/protocol'
import { ArrowUp, Pencil, X } from 'lucide-react-native'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { TextInput, View } from 'react-native'
import { type DaemonClient, DaemonRequestError, useDaemonClient } from '@/core/connection'
import { errorMessage } from '@/core/connection/error-message'
import { showFailure, showStatus } from '@/core/feedback/status-store'
import { fontSize, makeStyles, radius, space, useTheme } from '@/core/theme'
import { Button, IconButton, Sheet, Text } from '@/ui'
import { selectQueueFor, useQueueStore } from '../store'

/**
 * Dashed `QUEUED · N` card above the composer: the session's queued prompts in delivery order,
 * each with Edit (a sheet, so attachments are kept), Send now and Remove, plus `Send all now`.
 * Remove takes effect at once and offers Undo, which puts the prompt back in its place (#659).
 * A failed delivery shows its error on the row. Hidden when the queue is empty.
 */
export function QueueCard({ sessionId }: { sessionId: string }) {
  const { t } = useTranslation()
  const { colors } = useTheme()
  const styles = useStyles()
  const client = useDaemonClient()
  const items = useQueueStore(selectQueueFor(sessionId))
  const [editing, setEditing] = useState<QueuedMessage | null>(null)
  const [busy, setBusy] = useState(false)
  if (items.length === 0) return null

  const run = async (action: () => Promise<unknown>) => {
    setBusy(true)
    try {
      await action()
    } catch (error) {
      showFailure(t('queue.actionFailed'), errorMessage(error, t))
    } finally {
      setBusy(false)
    }
  }
  const sendNow = (itemId: string) =>
    client && run(() => client.request({ type: 'queue.sendNow', sessionId, itemId }, { timeoutMs: 30_000 }))
  const remove = (item: QueuedMessage, index: number) =>
    client &&
    run(async () => {
      await client.request({ type: 'queue.remove', sessionId, itemId: item.id })
      showStatus({
        message: t('queue.removed'),
        action: { label: t('sessionActions.undo'), onPress: () => void restore(client, item, index) },
      })
    })
  // Back in its place; a daemon from before `queue.restore` queues it again at the end instead.
  const restore = async (on: DaemonClient, item: QueuedMessage, index: number) => {
    try {
      await on.request({ type: 'queue.restore', sessionId, item, index }).catch(async (error: unknown) => {
        if (!(error instanceof DaemonRequestError) || error.code !== 'unknown_type') throw error
        await on.request({
          type: 'session.input',
          sessionId,
          text: item.text,
          attachmentIds: item.attachmentIds,
          mode: 'queue',
        })
      })
    } catch (error) {
      showFailure(t('queue.actionFailed'), errorMessage(error, t))
    }
  }
  const flush = () =>
    client && run(() => client.request({ type: 'queue.flush', sessionId }, { timeoutMs: 90_000 }))
  const save = (itemId: string, text: string) =>
    client && run(() => client.request({ type: 'queue.update', sessionId, itemId, text }))

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text size="xs" weight="bold" color="textMuted" style={styles.title}>
          {t('queue.count', { count: items.length })}
        </Text>
        <Button
          label={t('queue.sendAll')}
          variant="ghost"
          compact
          disabled={busy}
          onPress={() => void flush()}
        />
      </View>
      {items.map((item, index) => (
        <View key={item.id} style={styles.row}>
          {/* Remove sits apart from Send now, on its own line, so a mis-tap cannot turn a tap on
              Send now into Remove (#324) — the two buttons never share an edge. */}
          <View style={styles.rowTop}>
            <Text size="xs" color="textMuted" style={styles.index}>
              {index + 1}
            </Text>
            <View style={styles.text}>
              <Text size="sm" numberOfLines={2}>
                {item.text || t('queue.withPhotos', { count: item.attachmentIds.length })}
              </Text>
              {item.text && item.attachmentIds.length > 0 ? (
                <Text size="xs" color="textMuted">
                  {t('queue.withPhotos', { count: item.attachmentIds.length })}
                </Text>
              ) : null}
              {item.error ? (
                <Text size="xs" color="danger" numberOfLines={2}>
                  {t('queue.failed')}: {item.error}
                </Text>
              ) : null}
            </View>
            <IconButton
              icon={X}
              size={16}
              label={t('queue.remove')}
              disabled={busy}
              onPress={() => void remove(item, index)}
            />
          </View>
          <View style={styles.rowBottom}>
            <IconButton
              icon={Pencil}
              size={16}
              label={t('queue.edit')}
              disabled={busy}
              onPress={() => setEditing(item)}
            />
            <IconButton
              icon={ArrowUp}
              size={16}
              filled
              label={t('queue.sendNow')}
              disabled={busy}
              onPress={() => void sendNow(item.id)}
            />
          </View>
        </View>
      ))}
      <EditSheet
        item={editing}
        onCancel={() => setEditing(null)}
        onSave={(text) => {
          if (editing) void save(editing.id, text)
          setEditing(null)
        }}
      />
      {busy ? (
        <View pointerEvents="none" style={[styles.veil, { backgroundColor: colors.backdrop }]} />
      ) : null}
    </View>
  )
}

function EditSheet({
  item,
  onCancel,
  onSave,
}: {
  item: QueuedMessage | null
  onCancel: () => void
  onSave: (text: string) => void
}) {
  const { t } = useTranslation()
  const { colors } = useTheme()
  const styles = useStyles()
  const [text, setText] = useState('')
  // The field takes the item's text each time the sheet opens for a different prompt.
  const [forItem, setForItem] = useState<string | null>(null)
  if (item && forItem !== item.id) {
    setForItem(item.id)
    setText(item.text)
  }
  const canSave = item !== null && (text.trim().length > 0 || item.attachmentIds.length > 0)
  return (
    <Sheet
      visible={item !== null}
      onClose={onCancel}
      title={t('queue.editTitle')}
      // Cancel and Save in the top bar; closing with an edited prompt asks first (#650).
      actions={{
        confirmLabel: t('queue.save'),
        canConfirm: canSave,
        dirty: item !== null && text !== item.text,
        onConfirm: () => onSave(text),
        onCancel,
      }}
    >
      <TextInput
        value={text}
        onChangeText={setText}
        multiline
        autoFocus
        autoCapitalize="none"
        autoCorrect={false}
        placeholderTextColor={colors.textMuted}
        style={styles.input}
      />
    </Sheet>
  )
}

const useStyles = makeStyles((theme) => ({
  card: {
    marginHorizontal: space.sm,
    marginBottom: space.sm,
    padding: space.sm,
    gap: space.xs,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: theme.colors.borderStrong,
    backgroundColor: theme.colors.surface,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  title: { flex: 1, letterSpacing: 1 },
  row: { gap: space.xs },
  rowTop: { flexDirection: 'row', alignItems: 'flex-start', gap: space.xs },
  rowBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: space.xs },
  index: { width: 16, textAlign: 'right', marginTop: 2 },
  text: { flex: 1, gap: 2 },
  veil: { ...StyleSheetAbsoluteFill, borderRadius: radius.lg, opacity: 0.4 },
  input: {
    minHeight: 96,
    maxHeight: 220,
    padding: space.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.background,
    color: theme.colors.text,
    fontFamily: theme.fonts.regular,
    fontSize: fontSize.md,
    textAlignVertical: 'top',
  },
}))

const StyleSheetAbsoluteFill = { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 } as const
