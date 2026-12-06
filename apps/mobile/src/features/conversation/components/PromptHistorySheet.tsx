import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { FlatList, View } from 'react-native'
import { makeStyles, radius, space } from '@/core/theme'
import { Button, Pressable, Sheet, Text } from '@/ui'
import { type PromptHistoryItem, promptHistory } from '../prompt-history'
import type { StreamState } from '../store'

/** Sheet with the session's prompts, newest first; `onPick` jumps to one in the conversation. */
export function PromptHistorySheet({
  visible,
  stream,
  onPick,
  onLoadEarlier,
  onClose,
}: {
  visible: boolean
  stream: StreamState
  onPick: (item: PromptHistoryItem) => void
  onLoadEarlier: () => void
  onClose: () => void
}) {
  const { t } = useTranslation()
  const styles = useStyles()
  // Built only while the sheet is open: it stays mounted, and the entries change on every arrival.
  const prompts = useMemo(
    () => (visible ? promptHistory(stream.entries, (count) => t('images.count', { count })) : []),
    [visible, stream.entries, t],
  )

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      title={t('promptHistory.title')}
      header={
        <Text size="xs" color="textMuted">
          {t('promptHistory.hint')}
        </Text>
      }
      scroll={false}
    >
      <FlatList
        data={prompts}
        keyExtractor={(item) => item.key}
        style={styles.list}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            onPress={() => onPick(item)}
            style={({ pressed }) => [styles.prompt, pressed && styles.pressed]}
          >
            <Text size="sm" numberOfLines={3}>
              {item.text}
            </Text>
          </Pressable>
        )}
        ListEmptyComponent={
          <Text size="sm" color="textMuted" style={styles.center}>
            {t('promptHistory.empty')}
          </Text>
        }
        ListFooterComponent={
          <View style={styles.footer}>
            {stream.hasMore ? (
              <Button
                label={stream.loadingOlder ? t('promptHistory.loading') : t('promptHistory.loadEarlier')}
                variant="secondary"
                compact
                loading={stream.loadingOlder}
                disabled={stream.loadingOlder}
                onPress={onLoadEarlier}
              />
            ) : prompts.length > 0 ? (
              <Text size="xs" color="textMuted" style={styles.center}>
                {t('promptHistory.start')}
              </Text>
            ) : null}
          </View>
        }
      />
    </Sheet>
  )
}

const useStyles = makeStyles((theme) => ({
  list: { flex: 1 },
  content: { gap: space.sm, paddingVertical: space.sm },
  prompt: {
    padding: space.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surfaceRaised,
  },
  pressed: { borderColor: theme.colors.accent },
  center: { textAlign: 'center', padding: space.md },
  footer: { paddingTop: space.xs },
}))
