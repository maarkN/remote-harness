import { Host as ComposeHost, DatePickerDialog, TimePickerDialog } from '@expo/ui/jetpack-compose'
import { DatePicker, Host } from '@expo/ui/swift-ui'
import { datePickerStyle, labelsHidden, tint } from '@expo/ui/swift-ui/modifiers'
import { type ReactElement, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Platform } from 'react-native'
import { fontSize, makeStyles, radius, space, useTheme } from '@/core/theme'
import { Pressable, Text } from '@/ui'
import { dayOfUtc, pickedDate, pickedTime, pickerValue, utcDay } from './logic'

type FieldProps = {
  /** The form's `YYYY-MM-DD`. */
  date: string
  /** The form's `HH:MM`. */
  time: string
  /** Read by screen readers and shown as the iOS picker's title. */
  label: string
  onChange: (value: string) => void
}

const startOfToday = () => {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), now.getDate())
}

/** Whether the phone's region shows a 24-hour clock (Android's time dialog asks for it). */
function uses24Hour(): boolean {
  const options = new Intl.DateTimeFormat(undefined, { hour: 'numeric' }).resolvedOptions()
  if (options.hourCycle) return options.hourCycle === 'h23' || options.hourCycle === 'h24'
  return options.hour12 === false
}

/**
 * The once schedule's day (#657): the system's compact date picker on iOS (from today on), a field
 * that opens the Material date dialog on Android. Formatted by the phone's region; nothing to type.
 */
export function ScheduleDateField({ date, time, label, onChange }: FieldProps) {
  const value = pickerValue(date, time)
  if (Platform.OS === 'ios')
    return (
      <CompactPicker
        label={label}
        value={value}
        component="date"
        minimum={startOfToday()}
        onChange={(picked) => onChange(pickedDate(picked))}
      />
    )
  return (
    <DialogField
      label={label}
      text={value.toLocaleDateString(undefined, {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })}
      dialog={(close) => (
        <DatePickerDialog
          initialDate={(utcDay(date) ?? utcDay(pickedDate(value)))?.toISOString() ?? null}
          selectableDates={{ start: utcDay(pickedDate(new Date())) ?? undefined }}
          onDateSelected={(picked) => {
            onChange(dayOfUtc(picked))
            close()
          }}
          onDismissRequest={close}
        />
      )}
    />
  )
}

/** The time a schedule runs (#657): the system's compact time picker on iOS, the Material time dialog on Android. */
export function ScheduleTimeField({ date, time, label, onChange }: FieldProps) {
  const value = pickerValue(date, time)
  if (Platform.OS === 'ios')
    return (
      <CompactPicker
        label={label}
        value={value}
        component="hourAndMinute"
        onChange={(picked) => onChange(pickedTime(picked))}
      />
    )
  return (
    <DialogField
      label={label}
      text={value.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}
      dialog={(close) => (
        <TimePickerDialog
          initialDate={value.toISOString()}
          is24Hour={uses24Hour()}
          onDateSelected={(picked) => {
            onChange(pickedTime(picked))
            close()
          }}
          onDismissRequest={close}
        />
      )}
    />
  )
}

/** SwiftUI's compact date picker: a button with the value that opens the calendar or the clock. */
function CompactPicker({
  label,
  value,
  component,
  minimum,
  onChange,
}: {
  label: string
  value: Date
  component: 'date' | 'hourAndMinute'
  minimum?: Date
  onChange: (picked: Date) => void
}) {
  const theme = useTheme()
  const styles = useStyles()
  return (
    <Host matchContents colorScheme={theme.scheme} style={styles.compact}>
      <DatePicker
        title={label}
        selection={value}
        displayedComponents={[component]}
        {...(minimum ? { range: { start: minimum } } : {})}
        onDateChange={onChange}
        modifiers={[datePickerStyle('compact'), labelsHidden(), tint(theme.colors.accent)]}
      />
    </Host>
  )
}

/** Android: the value in a field-like button; tapping it shows `dialog` until it is closed. */
function DialogField({
  label,
  text,
  dialog,
}: {
  label: string
  text: string
  dialog: (close: () => void) => ReactElement
}) {
  const { t } = useTranslation()
  const theme = useTheme()
  const styles = useStyles()
  const [open, setOpen] = useState(false)
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${text}`}
        accessibilityHint={t('schedules.pickHint')}
        onPress={() => setOpen(true)}
        style={({ pressed }) => [styles.field, pressed && styles.pressed]}
      >
        <Text style={styles.value}>{text}</Text>
      </Pressable>
      {open ? (
        <ComposeHost matchContents colorScheme={theme.scheme}>
          {dialog(() => setOpen(false))}
        </ComposeHost>
      ) : null}
    </>
  )
}

const useStyles = makeStyles((theme) => ({
  compact: { alignSelf: 'flex-start' },
  field: {
    alignSelf: 'flex-start',
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: space.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.background,
  },
  value: { fontSize: fontSize.md },
  pressed: { opacity: 0.7 },
}))
