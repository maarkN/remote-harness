import { router, useLocalSearchParams } from 'expo-router'
import { DirectoryBrowser } from '@/features/lifecycle/DirectoryBrowser'
import { handPick } from '@/features/lifecycle/new-session-picks'
import { Screen } from '@/ui'

/** New session → Browse: the folder browser. */
export default function BrowseScreen() {
  const { path } = useLocalSearchParams<{ path?: string }>()
  return (
    <Screen>
      <DirectoryBrowser
        initialPath={path || '~'}
        onChoose={(cwd) => {
          handPick({ kind: 'cwd', cwd })
          router.back()
        }}
      />
    </Screen>
  )
}
