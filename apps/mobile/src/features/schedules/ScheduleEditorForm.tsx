import {
  SCHEDULE_PROMPT_MAX,
  SCHEDULE_TITLE_MAX,
  type Schedule,
  type ScheduleTarget,
} from '@remote-harness/protocol'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AccessibilityInfo, Alert, Switch, TextInput, View } from 'react-native'
import { useShallow } from 'zustand/react/shallow'
import { selectProfiles, useConnectionStore, useDaemonClient } from '@/core/connection'
import { errorMessage } from '@/core/connection/error-message'
import { fontSize, makeStyles, radius, space, useTheme } from '@/core/theme'
import { Button, Chip, Text, useSheetActions } from '@/ui'
import { DirectoryBrowser } from '../lifecycle/DirectoryBrowser'
import { directoryToBrowse } from '../lifecycle/directory-input'
import { RecentFoldersList } from '../lifecycle/RecentFoldersList'
import { useRecentProjects } from '../lifecycle/use-recent-projects'
import { useSessionsStore } from '../sessions/store'
import { TemplatesPicker } from '../templates/TemplatesSheet'
import {
  emptyForm,
  formFrom,
  formToInput,
  type ScheduleForm,
  type ScheduleFormError,
  toggleDay,
  WEEKDAYS,
} from './logic'
import { createSchedule, removeSchedule, updateSchedule } from './store'
import { ScheduleDateField, ScheduleTimeField } from './WhenPickers'

type NewTarget = Extract<ScheduleTarget, { kind: 'new' }>

/**
 * What the editor's sheet shows: the fields, or one of the pages they open (#649, #657) — the
 * templates picker, the recent folders of the profile or the folder browser. The fields keep what
 * was typed meanwhile.
 */
export type SchedulePage = 'form' | 'templates' | 'recent' | 'browse'

/** Titles of the open sessions that take input, by id (strings, so the selection stays shallow-equal). */
const selectOpenSessions = (s: {
  sessions: Record<string, { id: string; title: string; controllable: boolean; state: string }>
}) =>
  Object.fromEntries(
    Object.values(s.sessions)
      .filter((session) => session.controllable && session.state !== 'ended')
      .map((session) => [session.id, session.title]),
  )

/**
 * The schedule editor (#432): title, prompt (with the templates picker), where it runs (an open
 * session or a new one), when (repeat on weekdays or once), the switch; Save stays disabled while
 * a field is off, with the reason under the form. Delete (existing schedules) asks first.
 */
export function ScheduleEditorForm({
  schedule,
  preset,
  page,
  onPageChange,
  onDone,
  onCancel,
}: {
  schedule: Schedule | null
  /** A new schedule's starting point (the session menu passes its session). */
  preset?: { target?: ScheduleTarget | null }
  page: SchedulePage
  onPageChange: (page: SchedulePage) => void
  onDone: () => void
  onCancel: () => void
}) {
  const { t } = useTranslation()
  const { colors } = useTheme()
  const styles = useStyles()
  const client = useDaemonClient()
  const profiles = useConnectionStore(selectProfiles)
  const openSessions = useSessionsStore(useShallow(selectOpenSessions))
  const [form, setForm] = useState<ScheduleForm>(() => (schedule ? formFrom(schedule) : emptyForm(preset)))
  const initialTarget = form.target
  const [mode, setMode] = useState<'session' | 'new'>(initialTarget?.kind === 'new' ? 'new' : 'session')
  const [sessionId, setSessionId] = useState<string | null>(
    initialTarget?.kind === 'session' ? initialTarget.sessionId : null,
  )
  const [draft, setDraft] = useState<NewTarget>(() =>
    initialTarget?.kind === 'new'
      ? initialTarget
      : { kind: 'new', profileId: profiles[0]?.id ?? '', cwd: '', worktree: false },
  )
  const [busy, setBusy] = useState(false)
  // Why saving or deleting failed, under the form where it happened (#655).
  const [failure, setFailure] = useState<string | null>(null)
  const fail = (e: unknown) => {
    const text = `${t('schedules.failed')}: ${errorMessage(e, t)}`
    setFailure(text)
    AccessibilityInfo.announceForAccessibility(text)
  }
  // What the editor opened with: anything else is unsaved (#650).
  const [initial] = useState(() => JSON.stringify({ form, mode, sessionId, draft }))
  const dirty = JSON.stringify({ form, mode, sessionId, draft }) !== initial
  const sessionCwd = useSessionsStore((s) => (sessionId ? (s.sessions[sessionId]?.cwd ?? null) : null))
  // The new session's folder, like New session: typed, from the recent ones, or browsed (#657).
  const projects = useRecentProjects(mode === 'new' ? draft.profileId || null : null)
  const chooseFolder = (cwd: string) => {
    setDraft((d) => ({ ...d, cwd }))
    onPageChange('form')
  }

  const patch = (changes: Partial<ScheduleForm>) => setForm((current) => ({ ...current, ...changes }))
  const target: ScheduleTarget | null =
    mode === 'session'
      ? sessionId
        ? { kind: 'session', sessionId }
        : null
      : draft.profileId && draft.cwd.trim()
        ? { ...draft, cwd: draft.cwd.trim() }
        : null
  const check = formToInput({ ...form, target })
  const error: ScheduleFormError | null = check.ok ? null : check.error

  const save = async () => {
    if (!check.ok || !client) return
    setBusy(true)
    setFailure(null)
    try {
      if (schedule) await updateSchedule(client, schedule.id, check.input)
      else await createSchedule(client, check.input)
      onDone()
    } catch (e) {
      fail(e)
    } finally {
      setBusy(false)
    }
  }

  const confirmDelete = () => {
    if (!schedule || !client) return
    Alert.alert(t('schedules.deleteTitle'), t('schedules.deleteBody', { title: schedule.title }), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('schedules.delete'),
        style: 'destructive',
        onPress: () => {
          setFailure(null)
          removeSchedule(client, schedule.id).then(onDone).catch(fail)
        },
      },
    ])
  }

  const label = (text: string) => (
    <Text size="xs" color="textMuted">
      {text}
    </Text>
  )
  const sessionIds = Object.keys(openSessions)
  // In its sheet, Cancel and Save sit in the top bar (#650); the templates page shows neither.
  const inSheet = useSheetActions(
    page !== 'form'
      ? null
      : {
          confirmLabel: t('schedules.save'),
          canConfirm: check.ok && client !== null,
          busy,
          dirty,
          onConfirm: () => void save(),
          onCancel,
        },
  )

  if (page === 'templates') {
    return (
      <TemplatesPicker
        context={{ cwd: mode === 'new' ? draft.cwd.trim() || null : sessionCwd }}
        currentText={form.prompt}
        onPick={(text) => {
          patch({ prompt: form.prompt.trim() ? `${form.prompt.trimEnd()}\n${text}` : text })
          onPageChange('form')
        }}
        onClose={() => onPageChange('form')}
      />
    )
  }
  if (page === 'recent')
    return (
      <RecentFoldersList items={projects.data ?? []} selected={draft.cwd.trim()} onChoose={chooseFolder} />
    )
  if (page === 'browse')
    return <DirectoryBrowser initialPath={directoryToBrowse(draft.cwd)} onChoose={chooseFolder} />

  return (
    <View style={styles.form}>
      {label(t('schedules.titleLabel'))}
      <TextInput
        value={form.title}
        onChangeText={(title) => patch({ title })}
        placeholder={t('schedules.titlePlaceholder')}
        placeholderTextColor={colors.textMuted}
        maxLength={SCHEDULE_TITLE_MAX}
        returnKeyType="done"
        accessibilityLabel={t('schedules.titleLabel')}
        style={styles.input}
      />

      {label(t('schedules.promptLabel'))}
      <TextInput
        value={form.prompt}
        onChangeText={(prompt) => patch({ prompt })}
        placeholder={t('schedules.promptPlaceholder')}
        placeholderTextColor={colors.textMuted}
        multiline
        accessibilityLabel={t('schedules.promptLabel')}
        style={[styles.input, styles.multiline]}
      />
      <View style={styles.row}>
        <Button
          label={t('schedules.useTemplate')}
          variant="ghost"
          compact
          onPress={() => onPageChange('templates')}
        />
      </View>

      {label(t('schedules.targetLabel'))}
      <View style={styles.chips}>
        <Chip
          label={t('schedules.targetSession')}
          selected={mode === 'session'}
          onPress={() => setMode('session')}
        />
        <Chip label={t('schedules.targetNew')} selected={mode === 'new'} onPress={() => setMode('new')} />
      </View>
      {mode === 'session' ? (
        sessionIds.length === 0 ? (
          <Text size="sm" color="textMuted">
            {t('schedules.noSessions')}
          </Text>
        ) : (
          <View style={styles.chips}>
            {sessionIds.map((id) => (
              <Chip
                key={id}
                label={openSessions[id] ?? id}
                selected={sessionId === id}
                onPress={() => setSessionId(id)}
              />
            ))}
          </View>
        )
      ) : (
        <View style={styles.form}>
          {profiles.length > 1 ? (
            <>
              {label(t('schedules.profileLabel'))}
              <View style={styles.chips}>
                {profiles.map((profile) => (
                  <Chip
                    key={profile.id}
                    label={profile.name}
                    selected={draft.profileId === profile.id}
                    onPress={() => setDraft((d) => ({ ...d, profileId: profile.id }))}
                  />
                ))}
              </View>
            </>
          ) : null}
          {label(t('schedules.folderLabel'))}
          <TextInput
            value={draft.cwd}
            onChangeText={(cwd) => setDraft((d) => ({ ...d, cwd }))}
            placeholder={t('schedules.folderPlaceholder')}
            placeholderTextColor={colors.textMuted}
            autoCapitalize="none"
            autoCorrect={false}
            accessibilityLabel={t('schedules.folderLabel')}
            style={styles.input}
          />
          <View style={styles.row}>
            <Button
              label={t('schedules.recentFolders')}
              variant="ghost"
              compact
              disabled={!draft.profileId}
              onPress={() => onPageChange('recent')}
            />
            <Button
              label={t('newSession.browse')}
              variant="ghost"
              compact
              onPress={() => onPageChange('browse')}
            />
          </View>
          <View style={styles.switchRow}>
            <Text size="sm" style={styles.flex}>
              {t('schedules.worktree')}
            </Text>
            <Switch
              value={draft.worktree}
              onValueChange={(worktree) => setDraft((d) => ({ ...d, worktree }))}
              accessibilityLabel={t('schedules.worktree')}
              trackColor={{ true: colors.accent, false: colors.borderStrong }}
            />
          </View>
        </View>
      )}

      {label(t('schedules.whenLabel'))}
      <View style={styles.chips}>
        <Chip label={t('schedules.repeat')} selected={form.repeat} onPress={() => patch({ repeat: true })} />
        <Chip label={t('schedules.once')} selected={!form.repeat} onPress={() => patch({ repeat: false })} />
      </View>
      {form.repeat ? (
        <>
          <View style={styles.chips}>
            {WEEKDAYS.map((day) => (
              <Chip
                key={day}
                label={t(`schedules.days.d${day}`)}
                selected={form.days.includes(day)}
                onPress={() => patch({ days: toggleDay(form.days, day) })}
              />
            ))}
          </View>
          <Text size="xs" color="textMuted">
            {t('schedules.daysHint')}
          </Text>
        </>
      ) : (
        <>
          {label(t('schedules.dateLabel'))}
          <ScheduleDateField
            date={form.date}
            time={form.time}
            label={t('schedules.dateLabel')}
            onChange={(date) => patch({ date })}
          />
        </>
      )}
      {label(t('schedules.timeLabel'))}
      <ScheduleTimeField
        date={form.date}
        time={form.time}
        label={t('schedules.timeLabel')}
        onChange={(time) => patch({ time })}
      />
      <Text size="xs" color="textMuted">
        {t('schedules.clockHint')}
      </Text>

      <View style={styles.switchRow}>
        <Text size="sm" style={styles.flex}>
          {t('schedules.enabled')}
        </Text>
        <Switch
          value={form.enabled}
          onValueChange={(enabled) => patch({ enabled })}
          accessibilityLabel={t('schedules.enabled')}
          trackColor={{ true: colors.accent, false: colors.borderStrong }}
        />
      </View>

      {error ? (
        <Text size="xs" color={error === 'promptTooLong' ? 'danger' : 'textMuted'}>
          {t(`schedules.errors.${error}`, { max: SCHEDULE_PROMPT_MAX })}
        </Text>
      ) : null}
      {failure ? (
        <Text size="sm" color="danger" accessibilityLiveRegion="polite">
          {failure}
        </Text>
      ) : null}
      {inSheet && !schedule ? null : (
        <View style={styles.actions}>
          {schedule ? (
            <Button label={t('schedules.delete')} variant="danger" onPress={confirmDelete} />
          ) : null}
          <View style={styles.flex} />
          {inSheet ? null : <Button label={t('common.cancel')} variant="ghost" onPress={onCancel} />}
          {inSheet ? null : (
            <Button
              label={t('schedules.save')}
              variant="primary"
              disabled={!check.ok || !client}
              loading={busy}
              onPress={() => void save()}
            />
          )}
        </View>
      )}
    </View>
  )
}

const useStyles = makeStyles((theme) => ({
  form: { gap: space.sm },
  input: {
    backgroundColor: theme.colors.background,
    borderColor: theme.colors.border,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: space.md,
    color: theme.colors.text,
    fontFamily: theme.fonts.regular,
    fontSize: fontSize.md,
  },
  multiline: { minHeight: 108, textAlignVertical: 'top' },
  row: { flexDirection: 'row' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  actions: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingTop: space.xs },
  flex: { flex: 1 },
}))
