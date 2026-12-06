import { X } from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { Image, ScrollView, View } from 'react-native'
import { makeStyles, radius, space, useTheme } from '@/core/theme'
import { Pressable } from '@/ui'
import type { PreparedImage } from '../limits'

type Props = { images: PreparedImage[]; onRemove: (key: string) => void; disabled?: boolean }

/** Thumbnails of the photos waiting to be sent with the prompt. */
export function AttachmentChips({ images, onRemove, disabled }: Props) {
  const { t } = useTranslation()
  const { colors } = useTheme()
  const styles = useStyles()
  if (images.length === 0) return null
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {images.map((image, index) => (
        <View key={image.key} style={styles.chip}>
          <Image
            source={{ uri: image.uri }}
            style={styles.thumb}
            accessibilityLabel={t('attachments.photo', { index: index + 1 })}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('attachments.remove', { index: index + 1 })}
            hitSlop={REMOVE_SLOP}
            disabled={disabled}
            onPress={() => onRemove(image.key)}
            style={styles.remove}
          >
            <X size={12} color={colors.text} strokeWidth={3} />
          </Pressable>
        </View>
      ))}
    </ScrollView>
  )
}

const THUMB = 56
/** The remove button: 24 pt, with 8 pt of touch area around it (40 pt in all, #648). */
const REMOVE = 24
const REMOVE_SLOP = 8

const useStyles = makeStyles((theme) => ({
  // Room above the thumbnails for the remove button and its touch area (the scroll view clips).
  row: { gap: space.lg, paddingHorizontal: space.lg, paddingTop: space.lg },
  chip: { width: THUMB, height: THUMB },
  thumb: {
    width: THUMB,
    height: THUMB,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  remove: {
    position: 'absolute',
    top: -REMOVE / 3,
    right: -REMOVE / 3,
    width: REMOVE,
    height: REMOVE,
    borderRadius: REMOVE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
}))
