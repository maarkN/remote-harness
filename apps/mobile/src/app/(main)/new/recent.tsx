import { router, useLocalSearchParams } from 'expo-router'
import { handPick } from '@/features/lifecycle/new-session-picks'
import { RecentFoldersList } from '@/features/lifecycle/RecentFoldersList'
import { useRecentProjects } from '@/features/lifecycle/use-recent-projects'
import { Screen } from '@/ui'

/** New session → See all: every recent directory of the profile. */
export default function RecentFoldersScreen() {
  const { profileId, selected } = useLocalSearchParams<{ profileId: string; selected?: string }>()
  const projects = useRecentProjects(profileId ?? null)
  return (
    <Screen>
      <RecentFoldersList
        items={projects.data ?? []}
        selected={selected ?? ''}
        onChoose={(cwd) => {
          handPick({ kind: 'cwd', cwd })
          router.back()
        }}
      />
    </Screen>
  )
}
