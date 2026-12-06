import { X } from 'lucide-react-native'
import { type ReactNode, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  type StyleProp,
  View,
  type ViewStyle,
} from 'react-native'
import { useReducedMotion } from 'react-native-reanimated'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'
import { keys, useKeyCommand } from '@/core/keyboard/key-commands'
import { useWidthClass } from '@/core/layout'
import { keyboardOffset } from '@/core/platform/platform'
import { makeStyles, radius, space } from '@/core/theme'
import { Heading } from './Heading'
import { IconButton } from './IconButton'
import { SheetFrame } from './SheetFrame'
import { useSheetSlot } from './use-sheet-slot'

/** Widest an Android sheet gets on tablets; it is centered there. */
const SHEET_MAX_WIDTH = 560

export type SheetProps = {
  visible: boolean
  onClose: () => void
  /** Bold heading at the top. */
  title?: string
  /** Drawn under the title (or alone), left of the close button: hints, counts, custom headers. */
  header?: ReactNode
  /** Leading the header, e.g. a back button while the sheet shows a second page. */
  headerLeft?: ReactNode
  /** Stays under the content (e.g. a destructive action set apart, or the confirm buttons). */
  footer?: ReactNode
  children: ReactNode
  /**
   * The content scrolls (default). Pass `false` when it brings its own list (`FlatList`): it then
   * fills the sheet and scrolls itself.
   */
  scroll?: boolean
  /** iPad size: a form sheet (default) or the larger page sheet for long content. */
  size?: 'form' | 'page'
  /**
   * `false` while it must stay up (busy, or a choice that has to be made): no swipe, backdrop, Esc
   * or close button closes it.
   */
  dismissible?: boolean
  /** Spacing of the content (padding, gap) when the default does not fit. */
  contentStyle?: StyleProp<ViewStyle>
  accessibilityLabel?: string
}

/**
 * The app's sheet (#563, #649). One at a time (`sheet-queue.ts`): a sheet asked for while another is
 * up or closing waits for it to go.
 *
 * - iOS: the system sheet (form sheet, or page sheet with `size="page"`): swipe down to dismiss,
 *   centered at the system size on iPad, the system's own animation (Reduce Motion included). It
 *   has a single height, so no grabber. Text fields scroll above the keyboard.
 * - Android: a bottom sheet over a dimmed backdrop that closes it, at most 560 pt wide on tablets;
 *   it fades in instead of sliding with Remove animations on.
 *
 * Both have a header (`title`, `header`) with a close button, the content in a scroll view and an
 * optional `footer`. Esc and Android back close it.
 */
export function Sheet({
  visible,
  onClose,
  title,
  header,
  headerLeft,
  footer,
  children,
  scroll = true,
  size = 'form',
  dismissible = true,
  contentStyle,
  accessibilityLabel,
}: SheetProps) {
  const { t } = useTranslation()
  const insets = useSafeAreaInsets()
  const styles = useStyles()
  const regular = useWidthClass() === 'regular'
  const reduceMotion = useReducedMotion()
  const slot = useSheetSlot(visible)
  // Where the iOS sheet starts in the window: `KeyboardAvoidingView` needs it to keep the content and
  // the footer above the keyboard on iPhone (iPad moves its form sheets itself).
  const frame = useRef<View>(null)
  const [windowY, setWindowY] = useState<number | null>(null)
  const close = dismissible ? onClose : undefined
  useKeyCommand({ input: keys.keyInputEscape }, onClose, slot.presented && dismissible)

  const top = (
    <View style={[styles.header, headerLeft ? styles.headerWithLeft : null]}>
      {headerLeft}
      <View style={styles.headerContent}>
        {title ? <Heading>{title}</Heading> : null}
        {header}
      </View>
      {dismissible ? <IconButton icon={X} label={t('common.close')} onPress={onClose} /> : null}
    </View>
  )
  const body = scroll ? (
    <ScrollView
      style={Platform.OS === 'ios' ? styles.fill : styles.body}
      contentContainerStyle={[styles.content, contentStyle]}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="interactive"
      automaticallyAdjustKeyboardInsets
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.fill, styles.content, contentStyle]}>{children}</View>
  )
  const bottom = footer ? <View style={styles.footer}>{footer}</View> : null

  if (Platform.OS === 'ios') {
    return (
      <Modal
        visible={slot.presented}
        presentationStyle={size === 'page' ? 'pageSheet' : 'formSheet'}
        animationType="slide"
        allowSwipeDismissal={dismissible}
        // A swipe on a sheet that cannot be dismissed lands here too: it stays.
        onRequestClose={() => close?.()}
        onDismiss={slot.onDismiss}
      >
        <SafeAreaView
          ref={frame}
          edges={['bottom']}
          style={styles.native}
          accessibilityViewIsModal
          accessibilityLabel={accessibilityLabel}
          onAccessibilityEscape={close}
          onLayout={() => frame.current?.measureInWindow((_x, y) => setWindowY(y))}
        >
          {top}
          <KeyboardAvoidingView
            behavior="padding"
            enabled={!regular}
            keyboardVerticalOffset={keyboardOffset(windowY)}
            style={styles.fill}
          >
            {body}
            {bottom}
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>
    )
  }

  return (
    <Modal
      visible={slot.presented}
      transparent
      animationType={reduceMotion ? 'fade' : 'slide'}
      onRequestClose={() => close?.()}
    >
      <SheetFrame
        onClose={close}
        accessibilityLabel={accessibilityLabel}
        style={styles.backdrop}
        sheetStyle={[
          styles.sheet,
          !scroll && styles.tall,
          regular && styles.regular,
          { paddingBottom: insets.bottom + space.md },
        ]}
      >
        {top}
        {body}
        {bottom}
      </SheetFrame>
    </Modal>
  )
}

const useStyles = makeStyles((theme) => ({
  native: { flex: 1, backgroundColor: theme.colors.surface, paddingTop: space.lg, paddingBottom: space.md },
  backdrop: { flex: 1, backgroundColor: theme.colors.backdrop, justifyContent: 'flex-end' },
  sheet: {
    maxHeight: '88%',
    backgroundColor: theme.colors.surface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    borderTopWidth: 1,
    borderColor: theme.colors.border,
    paddingTop: space.lg,
  },
  // A list that scrolls itself needs a height to fill.
  tall: { height: '88%' },
  regular: {
    width: '100%',
    maxWidth: SHEET_MAX_WIDTH,
    alignSelf: 'center',
    borderLeftWidth: 1,
    borderRightWidth: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space.sm,
    paddingLeft: space.xl,
    paddingRight: space.md,
  },
  // A back button sits where the title's margin was.
  headerWithLeft: { paddingLeft: space.md },
  headerContent: { flex: 1, minWidth: 0, gap: space.xs },
  fill: { flex: 1 },
  body: { flexGrow: 0 },
  content: { paddingHorizontal: space.xl, paddingTop: space.md, paddingBottom: space.sm, gap: space.lg },
  footer: { paddingHorizontal: space.xl, paddingTop: space.sm },
}))
