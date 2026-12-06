import { useLocalSearchParams } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { SessionScreenFrame } from '@/features/conversation/components/SessionScreenTitle'
import { TerminalScreen } from '@/features/terminal/TerminalScreen'

export default function TerminalRoute() {
  const { t } = useTranslation()
  const { id } = useLocalSearchParams<{ id: string }>()
  return (
    <SessionScreenFrame sessionId={id} title={t('nav.terminal')}>
      <TerminalScreen sessionId={id} />
    </SessionScreenFrame>
  )
}
