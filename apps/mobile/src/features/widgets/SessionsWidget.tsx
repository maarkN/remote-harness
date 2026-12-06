import { AccessoryWidgetBackground, Button, HStack, Link, Spacer, Text, VStack } from '@expo/ui/swift-ui'
import {
  buttonStyle,
  containerBackground,
  font,
  foregroundStyle,
  frame,
  lineLimit,
  monospacedDigit,
  padding,
  strokeBorder,
  tint,
  truncationMode,
  widgetURL,
} from '@expo/ui/swift-ui/modifiers'
import { createWidget, type WidgetEnvironment } from 'expo-widgets'
import type { ReactNode } from 'react'
import type { WidgetSnapshot } from './logic'

/** Widget kind; same name in the `expo-widgets` plugin config (`app.config.ts`). */
export const SESSIONS_WIDGET_NAME = 'SessionsWidget'

/**
 * Home Screen and Lock Screen widget of the active computer. It runs in the widget runtime: only
 * `@expo/ui/swift-ui`, no app state and no imports used inside, so the texts arrive translated and
 * the colors per system appearance in the snapshot (`palette` dark, `paletteLight` light; the
 * literals below are the dark and light themes, used before the first snapshot). It follows the
 * Home Screen's appearance, and where iOS removes its background (StandBy, tinted, clear) it uses
 * the dark colors so nothing relies on it (#664). Small: counts; medium: up to three sessions or,
 * while a tool permission waits, that request (session, tool with its short target, Deny and a
 * prominent Allow); Lock Screen: counts and usage limits, in the system's vibrant rendering. No app
 * icon, no text under 11 pt. Before the app published any snapshot it draws a sample of its content
 * (the gallery preview; WidgetKit redacts it as the loading placeholder). The buttons' `app:`
 * targets make iOS run them in the app's process, which answers them (`push/background.ts`);
 * Allow's `auth:` asks for Face ID or the passcode first on a locked device (see the expo-widgets patch).
 */
function SessionsWidgetLayout(snapshot: Partial<WidgetSnapshot>, environment: WidgetEnvironment) {
  'widget'
  const family = environment.widgetFamily
  // Before the first snapshot: a sample of what the widget shows (English, it cannot translate).
  const sample: Partial<WidgetSnapshot> = {
    kind: 'computer',
    computer: 'Remote Harness',
    waiting: 1,
    running: 2,
    sessions: [
      {
        id: 'a',
        title: 'api-refactor',
        state: 'waiting',
        since: Date.now() - 120_000,
        link: 'remoteharness://',
      },
      {
        id: 'b',
        title: 'docs-site',
        state: 'running',
        since: Date.now() - 600_000,
        link: 'remoteharness://',
      },
      {
        id: 'c',
        title: 'release-notes',
        state: 'running',
        since: Date.now() - 900_000,
        link: 'remoteharness://',
      },
    ],
    labels: {
      waiting: 'waiting',
      running: 'working',
      states: { pending: 'Permission', waiting: 'Waiting for you', running: 'Working', idle: 'Idle' },
      request: '{tool} asks for permission',
      allow: 'Allow',
      deny: 'Deny',
      answering: 'Sending…',
      empty: 'No active sessions',
      pair: 'Open Remote Harness to pair a computer',
      updated: 'Updated {time}',
      fiveHour: '5h',
      weekly: 'Week',
    },
  }
  const props = snapshot.kind ? snapshot : sample
  // Without its background the system draws the widget on black or its own material: dark colors.
  const background = (environment as { showsContainerBackground?: boolean }).showsContainerBackground
  const light = environment.colorScheme === 'light' && background !== false
  const palette = light ? props.paletteLight : props.palette
  const backgroundColor = palette ? palette.background : light ? '#F3F3F1' : '#0D0D0D'
  const text = palette ? palette.text : light ? '#1B1A19' : '#E8E6E3'
  const textMuted = palette ? palette.textMuted : light ? '#66635F' : '#989592'
  const accent = palette ? palette.accent : light ? '#925B09' : '#E8A33D'
  const success = palette ? palette.success : light ? '#336E2E' : '#7FB069'
  const labels = props.labels ?? null
  const waiting = props.waiting ?? 0
  const running = props.running ?? 0
  const sessions = props.sessions ?? []
  const request = props.request ?? null
  const answering = request !== null && props.answering === request.requestId
  const listLink = props.listLink ?? 'remoteharness://'
  const paired = props.kind === 'computer'
  const limits = props.limits ?? { fiveHour: null, weekly: null }
  const updatedAt = props.updatedAt ?? 0
  // Lock Screen families: iOS 17 asks for a container background there too (the system removes it).
  const clear = containerBackground('clear', 'widget')

  const stateColor = (state: string) =>
    // The accent only for what waits for the user; running in the text color (#667).
    state === 'pending' || state === 'waiting' ? accent : state === 'running' ? text : textMuted
  const counts = labels ? `${waiting} ${labels.waiting} · ${running} ${labels.running}` : '—'
  const limitParts = labels
    ? [
        limits.fiveHour ? `${labels.fiveHour} ${Math.round(limits.fiveHour.percent)}%` : '',
        limits.weekly ? `${labels.weekly} ${Math.round(limits.weekly.percent)}%` : '',
      ].filter((part) => part.length > 0)
    : []
  const limitLine = limitParts.join(' · ')
  // "Updated {time}": the words around the snapshot's clock time.
  const updatedParts = (labels ? labels.updated : '').split('{time}')
  const updatedBefore = updatedParts.length === 2 ? (updatedParts[0] ?? '').trim() : ''
  const updatedAfter = updatedParts.length === 2 ? (updatedParts[1] ?? '').trim() : ''
  const small = (content: string, color: string) => (
    <Text modifiers={[font({ size: 11 }), foregroundStyle(color), lineLimit(1)]}>{content}</Text>
  )
  const updated =
    labels && updatedAt > 0 ? (
      <HStack spacing={3}>
        {updatedBefore ? small(updatedBefore, textMuted) : null}
        <Text
          date={new Date(updatedAt)}
          dateStyle="time"
          modifiers={[font({ size: 11 }), monospacedDigit(), foregroundStyle(textMuted), lineLimit(1)]}
        />
        {updatedAfter ? small(updatedAfter, textMuted) : null}
      </HStack>
    ) : null
  // The computer's name, without the app icon (HIG: the widget is already the app's).
  const header = (
    <HStack spacing={6}>
      <Text modifiers={[font({ size: 12, weight: 'semibold' }), foregroundStyle(textMuted), lineLimit(1)]}>
        {props.computer || 'Remote Harness'}
      </Text>
      <Spacer />
    </HStack>
  )
  const count = (value: number, label: string, color: string) => (
    <VStack alignment="leading" spacing={0}>
      <Text modifiers={[font({ size: 30, weight: 'bold', design: 'monospaced' }), foregroundStyle(color)]}>
        {`${value}`}
      </Text>
      {small(label, textMuted)}
    </VStack>
  )

  if (family === 'accessoryInline') {
    return <Text modifiers={[clear]}>{paired ? counts : labels ? labels.pair : 'Remote Harness'}</Text>
  }
  if (family === 'accessoryCircular') {
    return (
      <VStack spacing={0} modifiers={[clear, widgetURL(listLink)]}>
        <AccessoryWidgetBackground />
        <Text modifiers={[font({ size: 20, weight: 'bold', design: 'monospaced' })]}>{`${waiting}`}</Text>
        {labels ? <Text modifiers={[font({ size: 11 }), lineLimit(1)]}>{labels.waiting}</Text> : null}
      </VStack>
    )
  }
  if (family === 'accessoryRectangular') {
    return (
      <VStack alignment="leading" spacing={1} modifiers={[clear, widgetURL(listLink)]}>
        <Text modifiers={[font({ size: 14, weight: 'semibold' }), lineLimit(1)]}>
          {paired ? counts : labels ? labels.pair : 'Remote Harness'}
        </Text>
        {paired && limitLine ? (
          <Text modifiers={[font({ size: 12, design: 'monospaced' }), lineLimit(1)]}>{limitLine}</Text>
        ) : null}
        {paired ? updated : null}
      </VStack>
    )
  }

  const card = (content: ReactNode) => (
    <VStack
      alignment="leading"
      spacing={6}
      modifiers={[containerBackground(backgroundColor, 'widget'), widgetURL(listLink), foregroundStyle(text)]}
    >
      {content}
    </VStack>
  )

  if (!paired || !labels) {
    return card(
      <VStack alignment="leading" spacing={8}>
        {header}
        <Spacer />
        <Text modifiers={[font({ size: 13, weight: 'semibold' }), foregroundStyle(text)]}>
          {labels ? labels.pair : 'Remote Harness'}
        </Text>
      </VStack>,
    )
  }

  if (family === 'systemSmall') {
    return card(
      <VStack alignment="leading" spacing={4}>
        {header}
        <Spacer />
        <HStack spacing={14}>
          {count(waiting, labels.waiting, waiting > 0 ? accent : textMuted)}
          {count(running, labels.running, running > 0 ? text : textMuted)}
        </HStack>
        <Spacer />
        {limitLine ? small(limitLine, textMuted) : null}
        {updated}
      </VStack>,
    )
  }

  const rows = sessions.map((session) => (
    <Link key={session.id} destination={session.link}>
      <HStack spacing={6}>
        <Text modifiers={[font({ size: 11 }), foregroundStyle(stateColor(session.state))]}>●</Text>
        <Text
          modifiers={[
            font({ size: 13, weight: session.state === 'pending' ? 'semibold' : 'regular' }),
            foregroundStyle(text),
            lineLimit(1),
          ]}
        >
          {session.title || labels.states[session.state]}
        </Text>
        <Spacer />
        {small(labels.states[session.state], stateColor(session.state))}
        <Text
          date={new Date(session.since)}
          dateStyle="relative"
          modifiers={[
            font({ size: 11 }),
            monospacedDigit(),
            foregroundStyle(textMuted),
            lineLimit(1),
            frame({ maxWidth: 64 }),
          ]}
        />
      </HStack>
    </Link>
  ))
  // While a tool permission waits, it takes the place of the session rows (no link next to Allow):
  // which session asks and for what, then Deny and a prominent Allow, 12 pt apart.
  const requestBlock = request ? (
    <VStack
      alignment="leading"
      spacing={4}
      modifiers={[
        padding({ horizontal: 10, vertical: 6 }),
        strokeBorder({ content: accent, style: { lineWidth: 1 }, shape: 'roundedRectangle' }),
      ]}
    >
      <Text modifiers={[font({ size: 13, weight: 'semibold' }), foregroundStyle(text), lineLimit(1)]}>
        {request.session || request.text}
      </Text>
      <Text
        modifiers={[
          font({ size: 13, design: 'monospaced' }),
          foregroundStyle(accent),
          lineLimit(1),
          truncationMode('middle'),
        ]}
      >
        {request.line || request.text}
      </Text>
      {answering ? (
        small(labels.answering, textMuted)
      ) : (
        <HStack spacing={12}>
          <Spacer />
          {/* biome-ignore lint/a11y/useValidAriaRole: SwiftUI button role, not an ARIA role */}
          <Button
            label={labels.deny}
            role="destructive"
            target={`app:deny:${request.requestId}`}
            modifiers={[buttonStyle('bordered')]}
          />
          <Button
            label={labels.allow}
            target={`app:auth:allow:${request.requestId}`}
            modifiers={[buttonStyle('borderedProminent'), tint(success)]}
          />
        </HStack>
      )}
    </VStack>
  ) : null

  return card(
    <VStack alignment="leading" spacing={5}>
      <HStack spacing={6}>
        <Text modifiers={[font({ size: 12, weight: 'semibold' }), foregroundStyle(textMuted), lineLimit(1)]}>
          {props.computer || 'Remote Harness'}
        </Text>
        <Spacer />
        <Text
          modifiers={[font({ size: 12, design: 'monospaced' }), foregroundStyle(textMuted), lineLimit(1)]}
        >
          {counts}
        </Text>
      </HStack>
      {requestBlock ?? (rows.length > 0 ? rows : small(labels.empty, textMuted))}
      <Spacer />
      {requestBlock ? null : (
        <HStack spacing={6}>
          {limitLine ? small(limitLine, textMuted) : null}
          <Spacer />
          {updated}
        </HStack>
      )}
    </VStack>,
  )
}

export const SessionsWidget = createWidget<Partial<WidgetSnapshot>>(
  SESSIONS_WIDGET_NAME,
  SessionsWidgetLayout,
)
