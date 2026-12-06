import { router, Stack } from 'expo-router'
import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import type { SearchBarCommands } from 'react-native-screens'
import { useTheme } from '@/core/theme'
import { useSearchFocus } from '../search-focus'

/**
 * The iPhone session list's system chrome (#652): a large title that collapses on scroll, settings
 * and filters on the trailing edge, and a bottom toolbar with the search field and New session, as
 * in Mail and Notes. Render it after the list: the bottom toolbar is a view, and the large title
 * follows the first scroll view of the screen. iOS only; Android keeps its own header and the FAB.
 */
export function SessionListNativeHeader({
  onQuery,
  filtering,
  onFilters,
}: {
  onQuery: (query: string) => void
  filtering: boolean
  onFilters: () => void
}) {
  const { t } = useTranslation()
  const { colors } = useTheme()
  const search = useRef<SearchBarCommands>(null)
  // ⌘K / ⌘F focus the field.
  const requests = useSearchFocus((s) => s.requests)
  useEffect(() => {
    if (requests > 0) search.current?.focus()
  }, [requests])
  const title = t('sessions.title')
  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          title,
          headerTitle: title,
          headerLargeTitleEnabled: true,
          headerLargeTitleShadowVisible: false,
          // The list scrolls under the bar (its content inset follows it).
          headerTransparent: true,
        }}
      />
      <Stack.SearchBar
        ref={search}
        placeholder={t('sessions.searchPlaceholder')}
        onChangeText={(event) => onQuery(event.nativeEvent.text)}
        onCancelButtonPress={() => onQuery('')}
        hideWhenScrolling={false}
        autoCapitalize="none"
        textColor={colors.text}
        tintColor={colors.accentText}
      />
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button
          icon={filtering ? 'line.3.horizontal.decrease.circle.fill' : 'line.3.horizontal.decrease.circle'}
          accessibilityLabel={filtering ? t('a11y.filtersOn') : t('sessions.filters')}
          onPress={onFilters}
        />
        <Stack.Toolbar.Button
          icon="gearshape"
          accessibilityLabel={t('nav.settings')}
          onPress={() => router.push('/settings')}
        />
      </Stack.Toolbar>
      <Stack.Toolbar placement="bottom">
        <Stack.Toolbar.SearchBarSlot />
        <Stack.Toolbar.Spacer />
        <Stack.Toolbar.Button
          icon="square.and.pencil"
          accessibilityLabel={t('nav.newSession')}
          onPress={() => router.push('/new')}
        />
      </Stack.Toolbar>
    </>
  )
}
