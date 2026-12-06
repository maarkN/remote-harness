import { useLocalSearchParams } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { ChangesScreen } from '@/features/changes/ChangesScreen'
import { SessionScreenFrame } from '@/features/conversation/components/SessionScreenTitle'

export default function ChangesRoute() {
  const { t } = useTranslation()
  const { id } = useLocalSearchParams<{ id: string }>()
  return (
    <SessionScreenFrame sessionId={id} title={t('nav.changes')}>
      <ChangesScreen sessionId={id} />
    </SessionScreenFrame>
  )
}
