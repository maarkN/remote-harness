import { useLocalSearchParams } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { ConversationScreen } from '@/features/conversation/ConversationScreen'
import { SessionScreenFrame } from '@/features/conversation/components/SessionScreenTitle'
import { useSessionsStore } from '@/features/sessions/store'
import { subagentLabel } from '@/features/subagents/sort'

/** Read-only transcript of a subagent, with its session's title under its own (#669). */
export default function SubagentRoute() {
  const { t } = useTranslation()
  const { id, agentId } = useLocalSearchParams<{ id: string; agentId: string }>()
  const all = useSessionsStore((s) => s.sessions[id]?.subagents)
  const sub = all?.find((a) => a.agentId === agentId)
  return (
    <SessionScreenFrame sessionId={id} title={sub && all ? subagentLabel(sub, all, t) : t('nav.subagent')}>
      <ConversationScreen sessionId={id} agentId={agentId} />
    </SessionScreenFrame>
  )
}
