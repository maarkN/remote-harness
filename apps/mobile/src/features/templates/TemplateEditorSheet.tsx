import { useTranslation } from 'react-i18next'
import { Sheet } from '@/ui'
import type { PromptTemplate } from './logic'
import { TemplateEditorForm } from './TemplateEditorForm'

/** The editor in a sheet: a new template (`template` null) or an existing one. Mount it to show it. */
export function TemplateEditorSheet({
  template,
  onClose,
}: {
  template: PromptTemplate | null
  onClose: () => void
}) {
  const { t } = useTranslation()
  return (
    <Sheet visible onClose={onClose} title={template ? t('templates.edit') : t('templates.new')}>
      <TemplateEditorForm template={template} onDone={onClose} onCancel={onClose} />
    </Sheet>
  )
}
