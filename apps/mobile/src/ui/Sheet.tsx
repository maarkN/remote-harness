import { X } from 'lucide-react-native'
import { type ReactNode, useCallback, useLayoutEffect, useRef, useState } from 'react'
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
import { makeStyles, radius, space, useTheme } from '@/core/theme'
import { BarButton } from './BarButton'
import { confirmDiscard } from './confirm-discard'
import { Heading } from './Heading'
import { IconButton } from './IconButton'
import { SheetFrame } from './SheetFrame'
import { type SheetActions, SheetActionsContext } from './sheet-actions'
import { createActionsRegistry } from './sheet-actions-registry'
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
  /**
   * Cancel and the confirm action of an editor drawn by this sheet itself (#650); a form inside
   * registers them with `useSheetActions` instead.
   */
  actions?: SheetActions | null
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
  actions: ownActions = null,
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
  const theme = useTheme()
  // An editor inside registers its Cancel and confirm action (#650, `useSheetActions`): they take the
  // top bar, and closing with unsaved text asks first. The latest callbacks live in the registry;
  // `actions` only redraws when what the bar shows changes.
  const [registry] = useState(() => createActionsRegistry<SheetActions>())
  const [actions, setActions] = useState<SheetActions | null>(null)
  const register = useCallback(
    (id: string, next: SheetActions | null) => {
      const active = registry.set(id, next)
      setActions((shown) => (sameBar(shown, active) ? shown : active))
    },
    [registry],
  )
  useLayoutEffect(() => {
    register('sheet', ownActions)
  })
  const dirty = actions?.dirty ?? false
  const guarded = (leave: () => void) => () => {
    if (registry.active()?.dirty) confirmDiscard(t, theme, leave)
    else leave()
  }
  // Swipe, Esc, Android back, the backdrop and the close button.
  const requestClose = guarded(onClose)
  const close = dismissible ? requestClose : undefined
  useKeyCommand({ input: keys.keyInputEscape }, requestClose, slot.presented && dismissible)

  const top = actions ? (
    <View style={styles.bar}>
      <BarButton
        label={t('common.cancel')}
        disabled={actions.busy}
        onPress={guarded(() => registry.active()?.onCancel())}
      />
      <View style={styles.barTitle}>{title ? <Heading numberOfLines={1}>{title}</Heading> : null}</View>
      <BarButton
        label={actions.confirmLabel}
        prominent
        disabled={!actions.canConfirm}
        loading={actions.busy}
        onPress={() => registry.active()?.onConfirm()}
      />
    </View>
  ) : (
    <View style={[styles.header, headerLeft ? styles.headerWithLeft : null]}>
      {headerLeft}
      <View style={styles.headerContent}>
        {title ? <Heading>{title}</Heading> : null}
        {header}
      </View>
      {dismissible ? <IconButton icon={X} label={t('common.close')} onPress={requestClose} /> : null}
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
  const provided = <SheetActionsContext.Provider value={register}>{body}</SheetActionsContext.Provider>
  const bottom = footer ? <View style={styles.footer}>{footer}</View> : null

  if (Platform.OS === 'ios') {
    return (
      <Modal
        visible={slot.presented}
        presentationStyle={size === 'page' ? 'pageSheet' : 'formSheet'}
        animationType="slide"
        // With unsaved text a swipe only asks (the system bounces the sheet back).
        allowSwipeDismissal={dismissible && !dirty}
        // A swipe on a sheet that cannot be dismissed lands here too: it stays.
        onRequestClose={() => close?.()}
        onDismiss={slot.onDismiss}
      >
        <SafeAreaView
          ref={frame}
          // The sides too: on an iPhone in landscape the sheet covers the window (#668).
          edges={['left', 'right', 'bottom']}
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
            {provided}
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
        {provided}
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
  // Cancel · title · confirm, as in the system's sheets (#650).
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingHorizontal: space.md,
    marginTop: -space.sm,
  },
  barTitle: { flex: 1, minWidth: 0, alignItems: 'center' },
  headerContent: { flex: 1, minWidth: 0, gap: space.xs },
  fill: { flex: 1 },
  body: { flexGrow: 0 },
  content: { paddingHorizontal: space.xl, paddingTop: space.md, paddingBottom: space.sm, gap: space.lg },
  footer: { paddingHorizontal: space.xl, paddingTop: space.sm },
}))

/** Whether the top bar would look the same (the callbacks are read when pressed). */
function sameBar(a: SheetActions | null, b: SheetActions | null): boolean {
  if (a === null || b === null) return a === b
  return (
    a.confirmLabel === b.confirmLabel &&
    a.canConfirm === b.canConfirm &&
    a.busy === b.busy &&
    a.dirty === b.dirty
  )
}
