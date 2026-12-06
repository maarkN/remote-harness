import { MAX_TRANSCRIPT_SEARCH_QUERY } from '@remote-harness/protocol'
import { useIsFocused } from 'expo-router'
import { ChevronDown, ChevronUp, Search, X } from 'lucide-react-native'
import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { StyleSheet, TextInput, View } from 'react-native'
import { keys, useKeyCommand } from '@/core/keyboard/key-commands'
import { fontSize, makeStyles, radius, space, useTheme } from '@/core/theme'
import { useShortcutRequest } from '@/features/shortcuts/use-shortcut-request'
import { IconButton, Text } from '@/ui'
import { type FindState, findStatus } from '../find-search'

type Props = {
  /** What the field shows (the store's, applied once typing pauses). */
  value: string
  onChange: (value: string) => void
  /** The query `state` is for. */
  query: string
  state: FindState
  onOlder: () => void
  onNewer: () => void
  onClose: () => void
  /** Focus the field when the bar opens (not when it opens on a hit tapped in the list). */
  autoFocus: boolean
}

/**
 * Find in conversation: the field, where the current match is, previous (older), next (newer), close.
 * With a hardware keyboard (#654): ⌘F focuses the field, ⌘G / ⇧⌘G go to the older / newer match (⌘G
 * as Return), and Esc closes the bar, also from its field (not from another one, like the composer).
 */
export function FindBar({ value, onChange, query, state, onOlder, onNewer, onClose, autoFocus }: Props) {
  const { t } = useTranslation()
  const { colors } = useTheme()
  const styles = useStyles()
  const field = useRef<TextInput>(null)
  // Phones keep other sessions mounted under this one: only the one on screen takes the keys.
  const onScreen = useIsFocused()
  useShortcutRequest('findFocus', () => field.current?.focus(), onScreen)
  useKeyCommand({ input: 'g', modifierFlags: keys.keyModifierCommand }, onOlder, onScreen)
  useKeyCommand(
    { input: 'g', modifierFlags: keys.keyModifierCommand | keys.keyModifierShift },
    onNewer,
    onScreen,
  )
  useKeyCommand(
    { input: keys.keyInputEscape },
    () => {
      const focused = TextInput.State.currentlyFocusedInput()
      if (focused && !field.current?.isFocused()) return false
      onClose()
    },
    onScreen,
  )
  const status = findStatus(query, state)
  const label =
    status.kind === 'at'
      ? t(status.more ? 'find.positionMore' : 'find.position', {
          current: status.current,
          total: status.total,
        })
      : status.kind === 'searching'
        ? t('find.searching')
        : status.kind === 'none'
          ? t('find.none')
          : ''
  const atOldest = status.kind !== 'at' || (status.current === status.total && !status.more)
  const atNewest = status.kind !== 'at' || status.current === 1
  return (
    <View style={styles.bar}>
      <View style={styles.field}>
        <Search size={16} color={colors.textDim} />
        <TextInput
          ref={field}
          value={value}
          onChangeText={onChange}
          placeholder={t('find.placeholder')}
          placeholderTextColor={colors.textMuted}
          autoFocus={autoFocus}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          // Return goes on to the previous (older) match, like moving up through the conversation.
          onSubmitEditing={onOlder}
          submitBehavior="submit"
          maxLength={MAX_TRANSCRIPT_SEARCH_QUERY}
          style={styles.input}
          accessibilityLabel={t('find.placeholder')}
        />
        {label ? (
          <Text size="xs" color="textMuted" accessibilityLiveRegion="polite">
            {label}
          </Text>
        ) : null}
      </View>
      <IconButton icon={ChevronUp} label={t('find.previous')} onPress={onOlder} disabled={atOldest} />
      <IconButton icon={ChevronDown} label={t('find.next')} onPress={onNewer} disabled={atNewest} />
      <IconButton icon={X} label={t('find.close')} onPress={onClose} />
    </View>
  )
}

const useStyles = makeStyles((theme) => ({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    paddingHorizontal: space.md,
    paddingVertical: space.xs,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.border,
  },
  field: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingHorizontal: space.md,
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderWidth: 1,
    borderRadius: radius.md,
  },
  input: {
    flex: 1,
    paddingVertical: space.sm,
    color: theme.colors.text,
    fontFamily: theme.fonts.regular,
    fontSize: fontSize.md,
  },
}))
