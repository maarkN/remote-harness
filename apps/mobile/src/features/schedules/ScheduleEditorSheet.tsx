import type { Schedule, ScheduleTarget } from '@remote-harness/protocol'
import { ChevronLeft } from 'lucide-react-native'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { StyleSheet } from 'react-native'
import { space } from '@/core/theme'
import { IconButton, Sheet } from '@/ui'
import { ScheduleEditorForm, type SchedulePage } from './ScheduleEditorForm'

/**
 * The schedule editor in a sheet: a new schedule (`schedule` null) or an existing one. Mount it to
 * show it. Templates (#649), the recent folders and the folder browser (#657) open as pages of the
 * same sheet, with a back button.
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
  const [page, setPage] = useState<SchedulePage>('form')
  const titles: Record<SchedulePage, string> = {
    form: schedule ? t('schedules.edit') : t('schedules.new'),
    templates: t('templates.title'),
    recent: t('newSession.recentSheet.title'),
    browse: t('newSession.picker.title'),
  }
  return (
    <Sheet
      visible
      onClose={onClose}
      title={titles[page]}
      headerLeft={
        page !== 'form' ? (
          <IconButton icon={ChevronLeft} label={t('common.back')} onPress={() => setPage('form')} />
        ) : undefined
      }
      // The folder pages bring their own list.
      scroll={page === 'form' || page === 'templates'}
      contentStyle={styles.content}
    >
      <ScheduleEditorForm
        schedule={schedule}
        preset={preset}
        page={page}
        onPageChange={setPage}
        onDone={onClose}
        onCancel={onClose}
      />
    </Sheet>
  )
}

const styles = StyleSheet.create({ content: { gap: space.sm } })
