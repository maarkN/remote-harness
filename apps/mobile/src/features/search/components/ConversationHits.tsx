import { memo } from 'react'
import { useTranslation } from 'react-i18next'
import { ActivityIndicator, Pressable, View } from 'react-native'
import { makeStyles, radius, space, useTheme } from '@/core/theme'
import { relativeTime } from '@/core/utils/time'
import { Button, Text } from '@/ui'
import { type SearchHit, snippetRuns } from '../hits'
import type { ListSearchState } from '../list-search'

/** Whitespace runs (line breaks of a reply) read as one space in a two-line snippet. */
const flat = (text: string) => text.replace(/\s+/g, ' ')

/** Title of the In conversations section, with a spinner while the first results come. */
export const ConversationHitsHeader = memo(function ConversationHitsHeader({
  searching,
  deviceOnly,
}: {
  searching: boolean
  deviceOnly: ListSearchState['deviceOnly']
}) {
  const { t } = useTranslation()
  const { colors } = useTheme()
  const styles = useStyles()
  return (
    <View style={styles.header}>
      <View style={styles.headerLine}>
        <Text size="xs" weight="bold" color="textMuted" style={styles.headerTitle} accessibilityRole="header">
          {t('search.inConversations')}
        </Text>
        {searching ? (
          <ActivityIndicator
            size="small"
            color={colors.textMuted}
            accessibilityLabel={t('search.searching')}
          />
        ) : null}
      </View>
      {deviceOnly ? (
        <Text size="xs" color="textMuted">
          {deviceOnly === 'offline' ? t('search.deviceOnlyOffline') : t('search.deviceOnlyFailed')}
        </Text>
      ) : null}
    </View>
  )
})

/**
 * One hit of the session list's search: the session, the kind of entry and its time, then the
 * snippet with the matched words highlighted. Memoized on plain props; `onOpen` is stable.
 */
export const ConversationHitRow = memo(function ConversationHitRow({
  hit,
  title,
  onOpen,
}: {
  hit: SearchHit
  title: string
  onOpen: (hit: SearchHit) => void
}) {
  const { t } = useTranslation()
  const styles = useStyles()
  const name = title || t('common.session')
  const kind = t(`search.kind.${hit.kind}`)
  const time = hit.timestamp ? relativeTime(hit.timestamp, t) : ''
  const runs = snippetRuns(hit)
  return (
    <Pressable
      onPress={() => onOpen(hit)}
      accessibilityRole="button"
      accessibilityLabel={t('search.hitLabel', { title: name, kind, snippet: flat(hit.snippet) })}
      accessibilityHint={t('search.openHint')}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.meta}>
        <Text size="xs" weight="medium" numberOfLines={1} style={styles.title}>
          {name}
        </Text>
        <Text size="xs" color="textMuted" numberOfLines={1}>
          {time ? `${kind} · ${time}` : kind}
        </Text>
      </View>
      <Text size="sm" color="textMuted" numberOfLines={2}>
        {runs.map((run, i) =>
          run.match ? (
            // biome-ignore lint/suspicious/noArrayIndexKey: runs are positional and never reorder
            <Text key={i} size="sm" weight="bold" color="accentText">
              {flat(run.text)}
            </Text>
          ) : (
            flat(run.text)
          ),
        )}
      </Text>
    </Pressable>
  )
})

/** "More results": the daemon's next page. `onMore` is stable. */
export const ConversationHitsMore = memo(function ConversationHitsMore({
  loading,
  onMore,
}: {
  loading: boolean
  onMore: () => void
}) {
  const { t } = useTranslation()
  const styles = useStyles()
  return (
    <View style={styles.more}>
      <Button label={t('search.more')} onPress={onMore} loading={loading} variant="ghost" compact />
    </View>
  )
})

const useStyles = makeStyles((theme) => ({
  header: { gap: space.xxs, marginHorizontal: space.lg, marginTop: space.md, marginBottom: space.sm },
  headerLine: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  headerTitle: { textTransform: 'uppercase' },
  row: {
    gap: space.xs,
    marginHorizontal: space.lg,
    marginBottom: space.sm,
    paddingHorizontal: 13,
    paddingVertical: space.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  pressed: { opacity: 0.7 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: space.sm, minWidth: 0 },
  title: { flexShrink: 1 },
  more: { alignItems: 'center', marginBottom: space.sm },
}))
