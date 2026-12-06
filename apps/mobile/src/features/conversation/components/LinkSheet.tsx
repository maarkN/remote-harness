import { useTranslation } from 'react-i18next'
import { Pressable } from 'react-native'
import { makeStyles, radius, space } from '@/core/theme'
import { Sheet, Text } from '@/ui'
import { closeLinkSheet, runLinkAction, useLinkSheetStore } from '../link-menu'
import { linkActions } from '../links'

/** Long-press menu of a link on Android: the target and Open / Copy link / Share. */
export function LinkSheet() {
  const { t } = useTranslation()
  const styles = useStyles()
  const target = useLinkSheetStore((s) => s.target)

  return (
    <Sheet
      visible={target !== null}
      onClose={closeLinkSheet}
      header={
        <Text size="sm" color="info" numberOfLines={3} selectable>
          {target?.value}
        </Text>
      }
      contentStyle={styles.actions}
    >
      {target
        ? linkActions(target.kind).map((action) => (
            <Pressable
              key={action}
              accessibilityRole="button"
              onPress={() => {
                closeLinkSheet()
                runLinkAction(action, target, t)
              }}
              style={({ pressed }) => [styles.action, pressed && styles.pressed]}
            >
              <Text>{t(`conversation.link.${action}`)}</Text>
            </Pressable>
          ))
        : null}
    </Sheet>
  )
}

const useStyles = makeStyles((theme) => ({
  actions: { gap: space.sm },
  action: {
    padding: space.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surfaceRaised,
  },
  pressed: { borderColor: theme.colors.accent },
}))
