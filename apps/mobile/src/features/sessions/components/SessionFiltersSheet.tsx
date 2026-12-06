import type { Profile } from '@remote-harness/protocol'
import { useTranslation } from 'react-i18next'
import { StyleSheet } from 'react-native'
import { space } from '@/core/theme'
import { Sheet } from '@/ui'
import type { SessionFilter, SessionSort, StateFilter } from '../filter'
import { SessionFilterChips } from './SessionFilterChips'

/** The compact bar's filters button opens this: the same chips as the full header's row, wrapped. */
export function SessionFiltersSheet({
  visible,
  profiles,
  filter,
  sort,
  onChangeFilter,
  hiddenCount,
  onToggleState,
  onChangeSort,
  onClose,
}: {
  visible: boolean
  profiles: readonly Pick<Profile, 'id' | 'name'>[]
  filter: SessionFilter
  sort: SessionSort
  onChangeFilter: (patch: Partial<SessionFilter>) => void
  hiddenCount: number
  onToggleState: (state: Exclude<StateFilter, 'all'>) => void
  onChangeSort: () => void
  onClose: () => void
}) {
  const { t } = useTranslation()
  return (
    <Sheet visible={visible} onClose={onClose} title={t('sessions.filters')} contentStyle={styles.chips}>
      <SessionFilterChips
        profiles={profiles}
        filter={filter}
        sort={sort}
        onChangeFilter={onChangeFilter}
        hiddenCount={hiddenCount}
        onToggleState={onToggleState}
        onChangeSort={onChangeSort}
      />
    </Sheet>
  )
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.sm },
})
