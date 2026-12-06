import { router, useLocalSearchParams } from 'expo-router'
import { StyleSheet, View } from 'react-native'
import { space } from '@/core/theme'
import { handPick } from '@/features/lifecycle/new-session-picks'
import { ModelPicker } from '@/features/providers/ModelPickerSheet'
import { Screen } from '@/ui'

/** New session → Model: the provider's models for the start model. */
export default function NewSessionModelScreen() {
  const { profileId, selected } = useLocalSearchParams<{ profileId: string; selected?: string }>()
  return (
    <Screen>
      <View style={styles.page}>
        <ModelPicker
          profileId={profileId}
          selected={selected || null}
          onChoose={(model) => {
            handPick({ kind: 'model', model })
            router.back()
          }}
        />
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({ page: { flex: 1, paddingHorizontal: space.lg, paddingTop: space.md } })
