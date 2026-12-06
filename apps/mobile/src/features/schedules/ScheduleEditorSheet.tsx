import type { Schedule, ScheduleTarget } from '@remote-harness/protocol'
import { ChevronLeft } from 'lucide-react-native'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { StyleSheet } from 'react-native'
import { space } from '@/core/theme'
import { IconButton, Sheet } from '@/ui'
import { ScheduleEditorForm } from './ScheduleEditorForm'

/**
 * The schedule editor in a sheet: a new schedule (`schedule` null) or an existing one. Mount it to
 * show it. Templates open as a page of the same sheet, with a back button (#649).
 */
export function ScheduleEditorSheet({
  schedule,
  preset,
  onClose,
}: {
  schedule: Schedule | null
  preset?: { target?: ScheduleTarget | null }
  onClose: () => void
}) {
  const { t } = useTranslation()
  const [templatesOpen, setTemplatesOpen] = useState(false)
  return (
    <Sheet
      visible
      onClose={onClose}
      title={templatesOpen ? t('templates.title') : schedule ? t('schedules.edit') : t('schedules.new')}
      headerLeft={
        templatesOpen ? (
          <IconButton icon={ChevronLeft} label={t('common.back')} onPress={() => setTemplatesOpen(false)} />
        ) : undefined
      }
      contentStyle={styles.content}
    >
      <ScheduleEditorForm
        schedule={schedule}
        preset={preset}
        templatesOpen={templatesOpen}
        onTemplatesOpenChange={setTemplatesOpen}
        onDone={onClose}
        onCancel={onClose}
      />
    </Sheet>
  )
}

const styles = StyleSheet.create({ content: { gap: space.sm } })
