import type { Profile } from '@remote-harness/protocol'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { makeStyles, space } from '@/core/theme'
import { Chip } from '@/ui'
import { setSessionDensity, useSessionDensityStore } from '../density-store'
import type { SessionFilter, SessionSort, StateFilter } from '../filter'

/**
 * Profile, active/ended/hidden, sort and density chips — shared by the header's horizontal row and the
 * compact bar's filters sheet, so the two layouts can't drift apart. Hidden shows while some session
 * is hidden (or its filter is on) and lists them to bring back (#659).
 */
export function SessionFilterChips({
  profiles,
  filter,
  sort,
  onChangeFilter,
  hiddenCount,
  onToggleState,
  onChangeSort,
}: {
  profiles: readonly Pick<Profile, 'id' | 'name'>[]
  filter: SessionFilter
  sort: SessionSort
  onChangeFilter: (patch: Partial<SessionFilter>) => void
  /** Sessions the list leaves out as hidden. */
  hiddenCount: number
  onToggleState: (state: Exclude<StateFilter, 'all'>) => void
  onChangeSort: () => void
}) {
  const { t } = useTranslation()
  const styles = useStyles()
  const density = useSessionDensityStore((s) => s.density)
  return (
    <>
      {profiles.length > 1 ? (
        <>
          <Chip
            label={t('sessions.all')}
            selected={filter.profileId === null}
            onPress={() => onChangeFilter({ profileId: null })}
          />
          {profiles.map((p) => (
            <Chip
              key={p.id}
              label={p.name}
              selected={filter.profileId === p.id}
              onPress={() => onChangeFilter({ profileId: filter.profileId === p.id ? null : p.id })}
            />
          ))}
          <View style={styles.divider} />
        </>
      ) : null}
      <Chip
        label={t('sessions.active')}
        selected={filter.state === 'active'}
        onPress={() => onToggleState('active')}
      />
      <Chip
        label={t('sessions.ended')}
        selected={filter.state === 'ended'}
        onPress={() => onToggleState('ended')}
      />
      {hiddenCount > 0 || filter.state === 'hidden' ? (
        <Chip
          label={t('sessions.hiddenFilter', { count: hiddenCount })}
          selected={filter.state === 'hidden'}
          onPress={() => onToggleState('hidden')}
        />
      ) : null}
      <View style={styles.divider} />
      <Chip
        ghost
        label={`${t(`sessions.sort.${sort}`)} ▾`}
        accessibilityLabel={`${t('sessions.sort.label')}: ${t(`sessions.sort.${sort}`)}`}
        onPress={onChangeSort}
      />
      <Chip
        ghost
        label={`${t(`sessions.density.${density}`)} ▾`}
        accessibilityLabel={`${t('sessions.density.label')}: ${t(`sessions.density.${density}`)}`}
        onPress={() => void setSessionDensity(density === 'compact' ? 'expanded' : 'compact')}
      />
    </>
  )
}

const useStyles = makeStyles((theme) => ({
  divider: {
    width: 1,
    alignSelf: 'stretch',
    backgroundColor: theme.colors.border,
    marginHorizontal: space.xs,
  },
}))
