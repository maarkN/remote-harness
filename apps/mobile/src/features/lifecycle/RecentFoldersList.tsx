import type { ProjectItem } from '@remote-harness/protocol'
import { Folder, FolderGit2 } from 'lucide-react-native'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FlatList, TextInput, View } from 'react-native'
import { fontSize, makeStyles, radius, space, useTheme } from '@/core/theme'
import { relativeTime, shortPath } from '@/core/utils/time'
import { Pressable, Text } from '@/ui'
import { recentDetail } from './new-session'
import { filterRecent, worktreeRoot } from './recent'

/**
 * Every recent directory of the profile (worktrees one row each), with a search box: the "See all"
 * screen of New session (#649).
 */
export function RecentFoldersList({
  items,
  selected,
  onChoose,
}: {
  items: readonly ProjectItem[]
  selected: string
  onChoose: (cwd: string) => void
}) {
  const { t } = useTranslation()
  const { colors } = useTheme()
  const styles = useStyles()
  const [query, setQuery] = useState('')

  return (
    <View style={styles.page}>
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder={t('newSession.recentSheet.search')}
        placeholderTextColor={colors.textMuted}
        accessibilityLabel={t('newSession.recentSheet.search')}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        style={styles.input}
      />
      <FlatList
        data={filterRecent(items, query)}
        keyExtractor={(item) => item.cwd}
        style={styles.list}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        automaticallyAdjustKeyboardInsets
        renderItem={({ item }) => {
          const detail = recentDetail(item, t)
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={shortPath(item.cwd)}
              onPress={() => onChoose(item.cwd)}
              style={({ pressed }) => [
                styles.row,
                pressed && styles.pressed,
                item.cwd === selected && styles.selected,
              ]}
            >
              {worktreeRoot(item.cwd) ? (
                <FolderGit2 size={16} color={colors.accentText} />
              ) : (
                <Folder size={16} color={colors.info} />
              )}
              <View style={styles.flex}>
                <Text size="sm" numberOfLines={1} ellipsizeMode="head">
                  {shortPath(item.cwd)}
                </Text>
                {detail ? (
                  <Text size="xs" color="textMuted" numberOfLines={1}>
                    {detail}
                  </Text>
                ) : null}
              </View>
              <Text size="xs" color="textMuted">
                {relativeTime(item.lastUsedAt, t)}
              </Text>
            </Pressable>
          )
        }}
        ListEmptyComponent={
          <Text size="sm" color="textMuted" style={styles.centerText}>
            {t('newSession.recentSheet.empty')}
          </Text>
        }
      />
    </View>
  )
}

const useStyles = makeStyles((theme) => ({
  page: { flex: 1, gap: space.sm, paddingHorizontal: space.lg, paddingTop: space.md },
  input: {
    backgroundColor: theme.colors.background,
    borderColor: theme.colors.border,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: space.md,
    color: theme.colors.text,
    fontFamily: theme.fonts.regular,
    fontSize: fontSize.md,
  },
  list: { flex: 1 },
  content: { gap: space.xs, paddingVertical: space.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    padding: space.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.background,
  },
  centerText: { textAlign: 'center' },
  pressed: { opacity: 0.7 },
  selected: { borderColor: theme.colors.accent },
  flex: { flex: 1 },
}))
