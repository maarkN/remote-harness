import { useTranslation } from 'react-i18next'
import { StyleSheet, View } from 'react-native'
import { space } from '@/core/theme'
import { Heading } from '@/ui'

/** "Sessions": the title of the list, in the stack header and in the iPad sidebar, with no mark (#667). */
export function ListTitle() {
  const { t } = useTranslation()
  return (
    <View style={styles.row}>
      <Heading size="lg" numberOfLines={1} chrome>
        {t('sessions.title')}
      </Heading>
    </View>
  )
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'center', gap: space.sm } })
