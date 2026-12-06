import { router, useLocalSearchParams } from 'expo-router'
import { ScrollView, StyleSheet } from 'react-native'
import { space } from '@/core/theme'
import { handPick } from '@/features/lifecycle/new-session-picks'
import { TemplatesPicker } from '@/features/templates/TemplatesSheet'
import { Screen } from '@/ui'

/** New session → Templates: picks the first prompt's text. */
export default function NewSessionTemplatesScreen() {
  const { cwd, branch } = useLocalSearchParams<{ cwd?: string; branch?: string }>()
  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
        <TemplatesPicker
          context={{ cwd: cwd || null, branch: branch || null }}
          onPick={(text) => {
            handPick({ kind: 'template', text })
            router.back()
          }}
          onClose={() => router.back()}
        />
      </ScrollView>
    </Screen>
  )
}

const styles = StyleSheet.create({ content: { padding: space.lg } })
