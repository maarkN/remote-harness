import { Button, HStack, Image, ProgressView, Spacer, Text, VStack } from '@expo/ui/swift-ui'
import {
  activityBackgroundTint,
  controlSize,
  font,
  foregroundStyle,
  frame,
  layoutPriority,
  lineLimit,
  minimumScaleFactor,
  monospacedDigit,
  padding,
  privacySensitive,
  progressViewStyle,
  resizable,
  strokeBorder,
  tint,
  truncationMode,
} from '@expo/ui/swift-ui/modifiers'
import { LIVE_ACTIVITY_NAME, type LiveStatusProps } from '@remote-harness/protocol'
import { createLiveActivity, type LiveActivityEnvironment } from 'expo-widgets'

/**
 * Lock screen and Dynamic Island layout of a session's live status (one activity per computer since
 * #663: the props are the session that needs the user first, `summary` counts the others). It runs
 * in the widget runtime: only `@expo/ui/swift-ui`, no app state, no imports used inside, so the
 * texts arrive translated in the props, the colors per system appearance in `props.palette` (dark)
 * and `props.paletteLight` (light; the literals below are the dark and light themes, used when an
 * older daemon sends none) and props from older daemons may lack the fields after `startedAt`. The
 * only icon is the session's agent glyph (`Agent-<id>` from the widget extension's asset catalog,
 * #471) or, without an agent in the props, the transparent app mark (`LiveActivityIcon`, a template
 * image tinted with the accent); color encodes only the state (border, state pill, timer, progress
 * bar, current glyph, Dynamic Island symbols and keyline), the accent only for a session that waits
 * for the user, working in the text color (#667). In the Dynamic Island a working session shows the
 * app mark with one wave more per step of the turn (`LiveActivityWaves1…3`), and the other states
 * an hourglass with a clock, a double check or a folder with a check (template images: SF Symbols
 * has no such symbols). The big timer counts the time in the
 * current state (working: the turn; waiting: the wait); once done, the phrase "Finished after
 * 12 min" takes its place (closed: the frozen total); the right side carries the summary of the
 * other sessions (else, waiting, the turn's working time; done, when it finished), all
 * self-updating `Text` dates, so no extra pushes. Text is 13 pt or larger and medium or heavier;
 * the folder, the current step and the phrase are privacy sensitive (redacted when the Lock Screen
 * hides sensitive content).
 * Nothing spins: widgets don't animate an indeterminate `ProgressView`, so progress is only the
 * ticking timer and, with a todo list, a determinate bar. While waiting, Deny and Allow are the only
 * controls (tapping the card opens the session): `deny:<requestId>` / `auth:allow:<requestId>` as
 * their target, which the app answers; `auth:` makes iOS ask for Face ID or the passcode before an
 * Allow on a locked phone, like the notification's Allow (see the expo-widgets patch).
 */
function SessionActivityLayout(props: LiveStatusProps, environment: LiveActivityEnvironment) {
  'widget'
  // The palette of the system appearance the activity is drawn in (#663).
  const light = environment?.colorScheme === 'light'
  const palette = light ? props.paletteLight : props.palette
  const background = palette ? palette.background : light ? '#F3F3F1' : '#0D0D0D'
  const text = palette ? palette.text : light ? '#1B1A19' : '#E8E6E3'
  const textMuted = palette ? palette.textMuted : light ? '#66635F' : '#989592'
  const accent = palette ? palette.accent : light ? '#925B09' : '#E8A33D'
  const success = palette ? palette.success : light ? '#336E2E' : '#7FB069'
  const state = props.state
  const stateColor =
    state === 'waiting' ? accent : state === 'done' ? success : state === 'closed' ? textMuted : text
  const working = state === 'working'
  const finished = state === 'done' || state === 'closed'
  const endedAt = props.endedAt ?? null
  const header = props.host ? `${props.title} · ${props.host}` : props.title
  const glyphs = props.glyphs ?? []
  const pending = props.pending ?? null
  const hint = props.hint ?? ''
  // Subagents and background tasks ("2 subagents · 1 background task"); older daemons send neither
  // these nor the current step ("Bash · pnpm test") and the todo progress.
  const tasks = props.tasks ?? ''
  const current = props.current ?? ''
  const progress = props.progress ?? null
  // Newer daemons: the phrase (or the opted-in task), the card labels and the other sessions.
  const labels = props.labels ?? null
  const doing = props.task || props.activity || ''
  const summary = props.summary ?? ''
  const changedAt = props.changedAt ?? 0
  const waiting = state === 'waiting'
  // "{time} ago" / "há {time}": the words around the live relative time.
  const agoParts = (props.ago ?? '').split('{time}')
  const agoBefore = agoParts.length === 2 ? (agoParts[0] ?? '') : ''
  const agoAfter = agoParts.length === 2 ? (agoParts[1] ?? '') : ''
  const stateLine = [props.status, props.step].filter((part) => part.length > 0).join(' · ')
  // Only older daemons' layout still shows the counts (it has no summary); the card has none (#663).
  const meta = [progress ? `☑ ${progress.done}/${progress.total}` : '', tasks, props.tools]
    .filter((part) => part.length > 0)
    .join(' · ')
  // Oldest on the left, the current step on the right; repeated glyphs get their own stable key.
  const seen: Record<string, number> = {}
  const ordered = [...glyphs].reverse().map((glyph) => {
    seen[glyph] = (seen[glyph] ?? 0) + 1
    return { glyph, key: `${glyph}-${seen[glyph]}` }
  })

  const twoDigits = (value: number) => (value < 10 ? `0${value}` : `${value}`)
  const duration = (ms: number) => {
    const total = Math.max(0, Math.floor(ms / 1000))
    const hours = Math.floor(total / 3600)
    const minutes = Math.floor((total % 3600) / 60)
    const seconds = twoDigits(total % 60)
    return hours > 0 ? `${hours}:${twoDigits(minutes)}:${seconds}` : `${minutes}:${seconds}`
  }

  // The agent's badge when the props name one the catalog has (the ids of `src/core/theme/agents.ts`,
  // listed here because nothing is imported into the widget); the app mark otherwise.
  const agentBadges = ['claude', 'codex', 'gemini', 'kimi', 'qwen']
  const agent = props.agent ?? ''
  const hasAgent = agentBadges.includes(agent)
  // The agent's glyph in its color, or the transparent mark tinted with the accent; no container.
  const mark = (size: number) => (
    <Image
      assetName={hasAgent ? `Agent-${agent}` : 'LiveActivityIcon'}
      modifiers={[
        resizable(),
        frame({ width: size, height: size }),
        ...(hasAgent ? [] : [foregroundStyle(accent)]),
      ]}
    />
  )
  // The working mark (#667): one wave more per step of the turn, one again after three (`liveWaves`
  // in the protocol, repeated here: nothing is imported into the widget); the full mark without steps.
  // A Live Activity only animates when its content changes, so each update lights the next wave.
  const steps = props.steps ?? 0
  const waves = steps >= 1 ? ((Math.floor(steps) - 1) % 3) + 1 : 3
  const wavingMark = (size: number) => (
    <Image
      assetName={`LiveActivityWaves${waves}`}
      modifiers={[resizable(), frame({ width: size, height: size }), foregroundStyle(text)]}
    />
  )
  const timerStyle = (size: number) => [
    font({ size, weight: 'semibold', design: 'monospaced' }),
    monospacedDigit(),
    foregroundStyle(stateColor),
  ]
  // Running: the turn; waiting (newer daemons): the wait. Ticks on its own. Ended: frozen at the
  // turn's duration. A count-up `timerInterval` always reads `m:ss` / `h:mm:ss`: the `.timer` date
  // style adapts to the room and turned into "6 minu…" on the lock screen (#543). It stops a week
  // after the start, which no state lasts.
  const timerStart = waiting && labels && changedAt > 0 ? changedAt : props.startedAt
  const timerWeek = 7 * 24 * 60 * 60 * 1000
  const timer = (size: number, maxWidth: number) =>
    !finished ? (
      <Text
        timerInterval={{ lower: new Date(timerStart), upper: new Date(timerStart + timerWeek) }}
        countsDown={false}
        modifiers={[...timerStyle(size), lineLimit(1), minimumScaleFactor(0.7), frame({ maxWidth })]}
      />
    ) : endedAt !== null ? (
      <Text modifiers={timerStyle(size)}>{duration(endedAt - props.startedAt)}</Text>
    ) : null
  const small = (content: string) => (
    <Text modifiers={[font({ size: 13, weight: 'medium' }), foregroundStyle(textMuted), lineLimit(1)]}>
      {content}
    </Text>
  )
  /** "<label> 30 min ago", the time counting by itself. */
  const since = (label: string, at: number) => (
    <HStack spacing={3}>
      {small(agoBefore ? `${label} ${agoBefore.trim()}` : label)}
      <Text
        date={new Date(at)}
        dateStyle="relative"
        modifiers={[
          font({ size: 13, weight: 'medium' }),
          monospacedDigit(),
          foregroundStyle(textMuted),
          lineLimit(1),
        ]}
      />
      {agoAfter.trim() ? small(agoAfter.trim()) : null}
    </HStack>
  )
  const timerLabel = labels ? (finished ? labels.total : waiting ? labels.waiting : labels.working) : ''
  // Done (newer daemons): "Finished after 12 min" in words where the timer was (#471).
  const donePhrase = state === 'done' && doing ? doing : ''
  // Big timer with its label (or the done phrase) on the left; how fresh the card is on the right.
  const timesRow = labels ? (
    <HStack spacing={8}>
      {donePhrase ? (
        <Text modifiers={[font({ size: 16, weight: 'bold' }), foregroundStyle(stateColor), lineLimit(1)]}>
          {donePhrase}
        </Text>
      ) : (
        timer(26, 140)
      )}
      {donePhrase ? null : small(timerLabel)}
      <Spacer />
      <VStack alignment="trailing" spacing={1}>
        {summary
          ? small(summary)
          : waiting && changedAt > props.startedAt
            ? small(`${labels.working} ${duration(changedAt - props.startedAt)}`)
            : null}
        {finished && endedAt !== null ? since(labels.finished, endedAt) : null}
      </VStack>
    </HStack>
  ) : null
  const statePill = (
    <Text
      modifiers={[
        font({ size: 13, weight: 'semibold' }),
        foregroundStyle(stateColor),
        lineLimit(1),
        padding({ horizontal: 8, vertical: 3 }),
        strokeBorder({ content: stateColor, style: { lineWidth: 1 }, shape: 'capsule' }),
      ]}
    >
      {`● ${props.status}`}
    </Text>
  )
  // Once done, the phrase already sits in the times row.
  const doingLine =
    doing && !donePhrase ? (
      <Text
        modifiers={[
          font({ size: 14, weight: 'semibold' }),
          foregroundStyle(text),
          lineLimit(1),
          privacySensitive(),
        ]}
      >
        {`↳ ${doing}`}
      </Text>
    ) : null
  const sessionTitle = (size: number) =>
    props.session ? (
      <Text modifiers={[font({ size, weight: 'bold' }), foregroundStyle(text), lineLimit(1)]}>
        {props.session}
      </Text>
    ) : null
  const sessionName = sessionTitle(16)
  const folder = props.path ? (
    <Text
      modifiers={[
        font({ size: 13, weight: 'medium', design: 'monospaced' }),
        foregroundStyle(textMuted),
        lineLimit(1),
        truncationMode('head'),
        privacySensitive(),
      ]}
    >
      {props.path}
    </Text>
  ) : null
  const stateText = (
    <Text modifiers={[font({ size: 13, weight: 'semibold' }), foregroundStyle(stateColor), lineLimit(1)]}>
      {stateLine}
    </Text>
  )
  const currentStep = current ? (
    <Text
      modifiers={[
        font({ size: 13, weight: 'medium', design: 'monospaced' }),
        foregroundStyle(text),
        lineLimit(1),
        truncationMode('middle'),
        privacySensitive(),
      ]}
    >
      {current}
    </Text>
  ) : null
  // What runs now (newer daemons: no counters line, #663).
  const detailRow = current ? (
    <HStack spacing={8}>
      {currentStep}
      <Spacer />
    </HStack>
  ) : null
  // Older daemons' layout: the counts beside the step, as before.
  const legacyDetailRow =
    current || meta ? (
      <HStack spacing={8}>
        {currentStep}
        <Spacer />
        {meta ? small(meta) : null}
      </HStack>
    ) : null
  const progressBar =
    working && progress ? (
      <ProgressView
        value={Math.min(1, progress.done / progress.total)}
        modifiers={[progressViewStyle('linear'), tint(stateColor)]}
      />
    ) : null
  const glyphRow =
    ordered.length > 0 ? (
      <HStack spacing={8}>
        {ordered.map(({ glyph, key }, index) => (
          <Text
            key={key}
            modifiers={[
              font({ size: 13, weight: 'semibold', design: 'monospaced' }),
              foregroundStyle(index === ordered.length - 1 ? stateColor : textMuted),
            ]}
          >
            {glyph}
          </Text>
        ))}
      </HStack>
    ) : null
  // Two controls only, apart enough not to hit the wrong one (HIG, Live Activities).
  const actions = pending ? (
    <HStack spacing={12}>
      {/* biome-ignore lint/a11y/useValidAriaRole: SwiftUI button role, not an ARIA role */}
      <Button
        label={pending.deny}
        role="destructive"
        target={`deny:${pending.requestId}`}
        modifiers={[controlSize('regular')]}
      />
      <Button
        label={pending.allow}
        target={`auth:allow:${pending.requestId}`}
        modifiers={[controlSize('regular'), foregroundStyle(success)]}
      />
    </HStack>
  ) : null
  const hintText = hint && state === 'closed' ? small(hint) : null
  const totalText = hint && state === 'done' ? small(hint) : null
  // The Dynamic Island's small views carry the state by symbol, or while working by a short timer
  // that fits the 28 pt circle when the island is limited in width (iOS 27, #663).
  const stateImage =
    state === 'waiting'
      ? 'StateWaiting'
      : state === 'done'
        ? 'StateIdle'
        : state === 'closed'
          ? 'StateEnded'
          : null
  const islandState = (size: number, maxWidth: number) =>
    stateImage ? (
      <Image
        assetName={stateImage}
        modifiers={[resizable(), frame({ width: size, height: size }), foregroundStyle(stateColor)]}
      />
    ) : (
      <Text
        timerInterval={{ lower: new Date(timerStart), upper: new Date(timerStart + timerWeek) }}
        countsDown={false}
        modifiers={[
          font({ size, weight: 'semibold', design: 'monospaced' }),
          monospacedDigit(),
          foregroundStyle(stateColor),
          lineLimit(1),
          minimumScaleFactor(0.6),
          frame({ maxWidth }),
        ]}
      />
    )

  const headerText = (size: number) => (
    <Text
      modifiers={[
        font({ size, weight: 'semibold' }),
        foregroundStyle(textMuted),
        lineLimit(1),
        layoutPriority(1),
      ]}
    >
      {header}
    </Text>
  )
  // Under the session name: `Personal · studio · ~/code/app`, the folder giving way first.
  const placeLine = props.session ? (
    <HStack spacing={4}>
      {headerText(13)}
      {props.path ? small('·') : null}
      {folder}
    </HStack>
  ) : (
    folder
  )
  // While working: the phrase with the latest steps' glyphs beside it.
  const doingRow = doingLine ? (
    <HStack spacing={8}>
      {doingLine}
      <Spacer />
      {glyphRow}
    </HStack>
  ) : (
    glyphRow
  )

  // Newer daemons. iOS gives a Live Activity 160 pt on the lock screen and clips the rest (#542), so
  // the rows are few and tight: header row, place line, times, (working) phrase and glyphs, current
  // step, then the progress bar, the buttons (waiting) or the hint (closed). Older daemons keep the
  // first layout, which is short.
  const card = labels ? (
    <VStack
      alignment="leading"
      spacing={4}
      modifiers={[
        padding({ horizontal: 14, vertical: 10 }),
        activityBackgroundTint(background),
        strokeBorder({ content: stateColor, style: { lineWidth: 2 }, shape: 'containerRelativeShape' }),
      ]}
    >
      <HStack spacing={8}>
        {mark(20)}
        {props.session ? sessionTitle(15) : headerText(13)}
        <Spacer />
        {statePill}
      </HStack>
      {placeLine}
      {timesRow}
      {working ? doingRow : null}
      {detailRow}
      {progressBar}
      {hintText}
      {actions}
    </VStack>
  ) : null

  return {
    banner: card ?? (
      <VStack
        alignment="leading"
        spacing={6}
        modifiers={[
          padding({ all: 14 }),
          activityBackgroundTint(background),
          strokeBorder({ content: stateColor, style: { lineWidth: 2 }, shape: 'containerRelativeShape' }),
        ]}
      >
        <HStack spacing={10}>
          {mark(24)}
          <VStack alignment="leading" spacing={2}>
            <Text
              modifiers={[font({ size: 13, weight: 'semibold' }), foregroundStyle(textMuted), lineLimit(1)]}
            >
              {header}
            </Text>
            {sessionName}
            {folder}
          </VStack>
          <Spacer />
          <VStack alignment="trailing" spacing={0}>
            {timer(28, 120)}
            {totalText}
          </VStack>
        </HStack>
        {progressBar}
        <HStack spacing={8}>
          {stateText}
          <Spacer />
          {glyphRow}
        </HStack>
        {legacyDetailRow}
        {hintText}
        {actions}
      </VStack>
    ),
    compactLeading: working ? wavingMark(20) : mark(20),
    compactTrailing: islandState(14, 44),
    compactTrailingLimited: islandState(12, 26),
    minimal: working ? wavingMark(18) : islandState(13, 30),
    minimalLimited: working ? wavingMark(16) : islandState(11, 24),
    // Read by the patched `expo-widgets` (older builds ignore them): the island's keyline, the Lock
    // Screen's system action, and the session the tap opens (the one shown, not the first one).
    keylineTint: stateColor,
    systemActionColor: text,
    ...(props.link ? { url: props.link } : {}),
    expandedLeading: (
      <HStack spacing={6}>
        {mark(20)}
        <Text modifiers={[font({ weight: 'semibold' }), lineLimit(1)]}>{header}</Text>
      </HStack>
    ),
    expandedTrailing: timer(16, 76),
    // The island has about as little room as the card: no folder or progress bar (the counts keep
    // `☑ 3/5`), and while waiting only what is asked and the buttons.
    expandedBottom: (
      // Insets keep the last row clear of the island's rounded corners and bottom edge (#543).
      <VStack alignment="leading" spacing={4} modifiers={[padding({ horizontal: 8, bottom: 8 })]}>
        {sessionTitle(15)}
        <HStack spacing={8}>
          {labels ? statePill : stateText}
          {waiting ? currentStep : null}
          <Spacer />
          {waiting ? null : glyphRow}
        </HStack>
        {waiting ? null : doingLine}
        {waiting ? null : detailRow}
        {hintText}
        {actions}
      </VStack>
    ),
  }
}

export const SessionActivity = createLiveActivity<LiveStatusProps>(LIVE_ACTIVITY_NAME, SessionActivityLayout)
