import { Stack } from 'expo-router'
import { type ReactNode, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Platform, StyleSheet, useWindowDimensions, View } from 'react-native'
import { REGULAR_HEIGHT_BREAKPOINT } from '@/core/layout'
import { useSessionsStore } from '@/features/sessions/store'
import { Text } from '@/ui'
import { headerTitleMaxWidth, navigationBarHeight, titleLines } from '../header-title'

/**
 * The title of a screen inside a session (#669): the screen's name over the session's, so the bar
 * says which session is on screen. Where the two lines do not fit the bar (`titleLines`: an iPhone in
 * landscape, the largest text sizes) it is one line, "Terminal · session". A header for screen readers,
 * with both names.
 */
export function SessionScreenTitle({
  sessionId,
  title,
  maxWidth,
}: {
  sessionId: string
  title: string
  maxWidth: number
}) {
  const { t } = useTranslation()
  const session = useSessionsStore((s) => s.sessions[sessionId]?.title) || t('common.session')
  const { height, fontScale } = useWindowDimensions()
  const lines = titleLines(navigationBarHeight(Platform.OS, height < REGULAR_HEIGHT_BREAKPOINT), fontScale)
  return (
    <View
      accessible
      accessibilityRole="header"
      accessibilityLabel={`${title}, ${session}`}
      style={[styles.box, { maxWidth }]}
    >
      {lines === 2 ? (
        <>
          <Text weight="bold" numberOfLines={1} chrome>
            {title}
          </Text>
          <Text size="xs" color="textMuted" numberOfLines={1} chrome>
            {session}
          </Text>
        </>
      ) : (
        <Text weight="bold" numberOfLines={1} chrome>
          {`${title} · ${session}`}
        </Text>
      )}
    </View>
  )
}

/**
 * A screen inside a session with `SessionScreenTitle` in its bar. It measures itself, as wide as the
 * bar, so the title stops before the back button's side (the native bar does not clip a custom
 * title); these screens have no bar actions.
 */
export function SessionScreenFrame({
  sessionId,
  title,
  children,
}: {
  sessionId: string
  title: string
  children: ReactNode
}) {
  const { width } = useWindowDimensions()
  const [barWidth, setBarWidth] = useState<number | null>(null)
  const maxWidth = headerTitleMaxWidth(barWidth ?? width, 0)
  return (
    <View style={styles.fill} onLayout={(event) => setBarWidth(event.nativeEvent.layout.width)}>
      <Stack.Screen
        options={{
          title,
          headerTitle: () => <SessionScreenTitle sessionId={sessionId} title={title} maxWidth={maxWidth} />,
        }}
      />
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  // iOS centers the title in the bar; Android starts it after the back button.
  box: { alignItems: Platform.OS === 'ios' ? 'center' : 'flex-start' },
})
