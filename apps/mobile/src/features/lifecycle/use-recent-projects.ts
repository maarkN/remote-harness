import { useQuery } from '@tanstack/react-query'
import { useComputerQueryKey, useDaemonClient, useIsConnected } from '@/core/connection'

/** The profile's recent directories (`projects.list`), shared by New session and its "See all" screen. */
export function useRecentProjects(profileId: string | null) {
  const client = useDaemonClient()
  const connected = useIsConnected()
  return useQuery({
    queryKey: useComputerQueryKey(['projects', profileId]),
    enabled: Boolean(client && connected && profileId),
    queryFn: async () => {
      const reply = await client!.request({ type: 'projects.list', profileId: profileId! })
      return reply.type === 'projects.results' ? reply.items : []
    },
  })
}
