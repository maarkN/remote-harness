import { router } from 'expo-router'
import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { AccessibilityInfo, StyleSheet, View } from 'react-native'
import { useConnectionStore } from '@/core/connection'
import { bannerKey } from '@/core/connection/banner'
import { space, useTheme } from '@/core/theme'
import { Pressable } from './Pressable'
import { Text } from './Text'

/**
 * What the banners mounted at once (the list under a conversation, a sidebar beside it) last read
 * out: only the first of them speaks.
 */
let lastHeard: { heard: string; at: number } | null = null
const SAME_ANNOUNCEMENT_MS = 1_000

/** Thin status strip shown whenever the socket is not open, announced when it appears or changes. */
export function ConnectionBanner() {
  const { t } = useTranslation()
  const { colors } = useTheme()
  const status = useConnectionStore((s) => s.status)
  const credentials = useConnectionStore((s) => s.credentials)
  const unreachable = useConnectionStore((s) => s.unreachable)
  const closeCode = useConnectionStore((s) => s.closeCode)
  const key =
    !credentials || status === 'open' || status === 'idle' ? null : bannerKey(status, unreachable, closeCode)
  // Read out when it appears or says something else (#655), not on every retry of a reconnection
  // (connecting ↔ reconnecting); the strip itself takes no focus.
  const text = key ? t(`connection.banner.${key}`) : null
  const said = useRef(text)
  said.current = text
  const heard = key === 'connecting' ? 'reconnecting' : key
  useEffect(() => {
    if (!heard || !said.current) return
    const now = Date.now()
    if (lastHeard?.heard === heard && now - lastHeard.at < SAME_ANNOUNCEMENT_MS) return
    lastHeard = { heard, at: now }
    AccessibilityInfo.announceForAccessibility(said.current)
  }, [heard])
  if (!key || !text) return null
  const danger = status === 'unauthorized'
  const background = { backgroundColor: danger ? colors.dangerSoft : colors.warningSoft }
  // Rejected: this phone is no longer paired there, so the strip is the way back (#658).
  if (key === 'unauthorized') {
    const action = t('connection.banner.pairAgain')
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${text} ${action}`}
        onPress={() => router.push('/pair')}
        style={({ pressed }) => [styles.base, styles.tappable, background, pressed && styles.pressed]}
      >
        <Text size="xs" color="danger">
          ● {text}{' '}
          <Text size="xs" weight="bold" color="danger">
            {action}
          </Text>
        </Text>
      </Pressable>
    )
  }
  return (
    <View style={[styles.base, background]}>
      <Text size="xs" color={danger ? 'danger' : 'warning'} accessibilityLabel={text}>
        ● {text}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  base: { paddingVertical: space.xs, paddingHorizontal: space.lg },
  tappable: { minHeight: 44, justifyContent: 'center' },
  pressed: { opacity: 0.7 },
})
