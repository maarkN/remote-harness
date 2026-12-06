import type { SubagentInfo } from '@remote-harness/protocol'
import { router } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { StyleSheet } from 'react-native'
import { space } from '@/core/theme'
import { Sheet, Text } from '@/ui'
import { SubagentRows } from './SubagentRows'
import { subagentCounts } from './sort'

/** Sheet with a session's subagents (the same rows as the tablet inspector); a row opens the conversation. */
export function SubagentsSheet({
  sessionId,
  subagents,
  visible,
  onClose,
}: {
  sessionId: string
  subagents: SubagentInfo[]
  visible: boolean
  onClose: () => void
}) {
  const { t } = useTranslation()
  const { count, running } = subagentCounts(subagents)
  const open = (agentId: string) => {
    onClose()
    router.push({ pathname: '/session/[id]/agent/[agentId]', params: { id: sessionId, agentId } })
  }
  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      title={t('subagents.title')}
      header={
        <Text size="sm" color="textMuted">
          {running > 0
            ? t('subagents.summaryRunning', { count, running })
            : t('subagents.summary', { count })}
        </Text>
      }
      contentStyle={styles.rows}
    >
      <SubagentRows subagents={subagents} onOpen={open} />
    </Sheet>
  )
}

const styles = StyleSheet.create({ rows: { gap: space.xs } })
