import { z } from 'zod'
import {
  AttachmentMimeTypeSchema,
  DaemonUpdateChannelSchema,
  DEVICE_NAME_MAX,
  DevicePlatformSchema,
  DIRECTORY_LIST_LIMIT,
  InputModeSchema,
  LiveFollowDeviceSchema,
  LivePaletteSchema,
  MAX_ATTACHMENTS,
  MAX_COMMAND_LENGTH,
  MAX_DIRECTORY_LIST_LIMIT,
  MAX_TRANSCRIPT_SEARCH_QUERY,
  PermissionAnswerSchema,
  PushRelaySchema,
  QueuedMessageSchema,
  RuleScopeSchema,
  ScheduleInputSchema,
  SessionNameSchema,
  SettingsPaneSchema,
  TRANSCRIPT_SEARCH_LIMIT,
  WorktreeActionSchema,
  wireAppBuild,
} from './domain.ts'

const id = z.string().min(1)
const sessionId = z.string().min(1)

export const ClientMessageSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('auth'),
    id,
    protocolVersion: z.number().int(),
    client: z.string().optional(),
    /** The app build that connects (#591); older apps send none. */
    app: wireAppBuild,
  }),
  z.object({ type: z.literal('ping'), id }),
  z.object({ type: z.literal('sessions.list'), id }),
  z.object({
    type: z.literal('session.subscribe'),
    id,
    sessionId,
    agentId: z.string().optional(),
    sinceCursor: z.number().int().nonnegative().optional(),
  }),
  z.object({ type: z.literal('session.unsubscribe'), id, sessionId, agentId: z.string().optional() }),
  /** Data of an image ref from a transcript entry; answered with `transcript.image`. */
  z.object({
    type: z.literal('transcript.image'),
    id,
    sessionId,
    agentId: z.string().optional(),
    imageId: z.string().min(1),
  }),
  z.object({
    type: z.literal('session.history'),
    id,
    sessionId,
    agentId: z.string().optional(),
    before: z.number().int().nonnegative(),
    limit: z.number().int().positive().max(200).default(50),
  }),
  /**
   * Whole-word search, case- and accent-insensitive, over the transcripts of the sessions the daemon
   * knows (newest first) or of one session; answered with `transcript.searchResult`, paged by `cursor`.
   */
  z.object({
    type: z.literal('transcript.search'),
    id,
    query: z.string().min(1).max(MAX_TRANSCRIPT_SEARCH_QUERY),
    sessionId: sessionId.optional(),
    limit: z.number().int().positive().max(TRANSCRIPT_SEARCH_LIMIT).default(20),
    /** `nextCursor` of the previous page. */
    cursor: z.string().min(1).optional(),
  }),
  z.object({
    type: z.literal('session.input'),
    id,
    sessionId,
    // May be empty when the prompt only carries images (the daemon rejects an empty prompt).
    text: z.string(),
    attachmentIds: z.array(z.string().min(1)).min(1).max(MAX_ATTACHMENTS).optional(),
    /** `now` pastes right away (default); `queue` holds it; `auto` holds it only while the session is busy. */
    mode: InputModeSchema.default('now'),
  }),
  /** One image per message; answered with `attachment.uploaded`. Size and bytes are checked by the daemon. */
  z.object({
    type: z.literal('attachment.upload'),
    id,
    sessionId,
    mimeType: AttachmentMimeTypeSchema,
    data: z.string().min(1),
  }),
  // Validated by the daemon against ALLOWED_KEYS so it can answer `invalid_key`.
  z.object({ type: z.literal('session.key'), id, sessionId, key: z.string().min(1) }),
  /** Queued prompts: edit the text (clears a delivery error), drop one, deliver one now, deliver all now. */
  z.object({ type: z.literal('queue.update'), id, sessionId, itemId: z.string().min(1), text: z.string() }),
  z.object({ type: z.literal('queue.remove'), id, sessionId, itemId: z.string().min(1) }),
  z.object({ type: z.literal('queue.sendNow'), id, sessionId, itemId: z.string().min(1) }),
  /**
   * Puts a prompt removed with `queue.remove` back at `index` among the session's queued prompts
   * (Undo, #659). Older daemons answer `unknown_type`; the app then queues it again at the end.
   */
  z.object({
    type: z.literal('queue.restore'),
    id,
    sessionId,
    item: QueuedMessageSchema,
    index: z.number().int().min(0),
  }),
  z.object({ type: z.literal('queue.flush'), id, sessionId }),
  /** Delivers the first queued prompt now (a notification action); `not_found` when the queue is empty. */
  z.object({ type: z.literal('queue.sendNext'), id, sessionId }),
  /** Scheduled prompts (#432): kept and run on the computer; `schedules.updated` follows every change. */
  z.object({ type: z.literal('schedules.list'), id }),
  z.object({ type: z.literal('schedule.create'), id, schedule: ScheduleInputSchema }),
  z.object({
    type: z.literal('schedule.update'),
    id,
    scheduleId: z.string().min(1),
    schedule: ScheduleInputSchema,
  }),
  z.object({ type: z.literal('schedule.remove'), id, scheduleId: z.string().min(1) }),
  /** Runs the schedule now, enabled or not, without touching its timing. */
  z.object({ type: z.literal('schedule.run'), id, scheduleId: z.string().min(1) }),
  z.object({ type: z.literal('session.setMode'), id, sessionId, mode: z.string() }),
  z.object({
    type: z.literal('permission.respond'),
    id,
    requestId: z.string().min(1),
    decision: z.enum(['allow', 'deny']),
    always: z.object({ rule: z.string().min(1), scope: RuleScopeSchema }).optional(),
  }),
  z.object({
    type: z.literal('permission.answer'),
    id,
    requestId: z.string().min(1),
    answer: PermissionAnswerSchema,
  }),
  z.object({
    type: z.literal('device.register'),
    id,
    fcmToken: z.string().min(1),
    // Optional for apps paired before Android support (they are iOS).
    platform: DevicePlatformSchema.optional(),
    relay: PushRelaySchema.optional(),
    /** This build draws turn pushes itself on Android (data messages with Reply / Interrupt). */
    turnActions: z.boolean().optional(),
    /** This build has widgets fed by the widget refresh push (data only, `event: "widgets"`). */
    widgets: z.boolean().optional(),
  }),
  /** This phone turned push off: the daemon forgets its token. */
  z.object({ type: z.literal('device.unregister'), id, fcmToken: z.string().min(1) }),
  z.object({ type: z.literal('app.visibility'), id, foreground: z.boolean() }),
  /** Sends a test push to this phone only (its registered token); answered with `push.testResult`. */
  z.object({ type: z.literal('push.test'), id, fcmToken: z.string().min(1) }),
  z.object({
    type: z.literal('live.register'),
    id,
    sessionId,
    platform: DevicePlatformSchema,
    fcmToken: z.string().min(1),
    /** iOS Live Activity push token (hex); absent on Android. */
    activityToken: z.string().min(1).optional(),
    relay: PushRelaySchema.optional(),
    /** App theme colors for the live status, echoed by the daemon in every update. */
    palette: LivePaletteSchema.optional(),
    /** Colors for the light system appearance (`palette` is the dark one), echoed the same way (#663). */
    paletteLight: LivePaletteSchema.optional(),
    /**
     * Android: the app draws the live status itself from FCM data messages (with Allow / Deny);
     * absent = the system draws it from the push's notification block.
     */
    androidDataMessages: z.boolean().optional(),
    /** Show the in-progress todo item on the lock screen (opt-in); absent keeps the session's previous choice. */
    showTask: z.boolean().optional(),
  }),
  z.object({ type: z.literal('live.unregister'), id, sessionId }),
  /** This phone follows the session: later turns start its live status in the background. */
  z.object({ type: z.literal('live.follow'), id, sessionId, device: LiveFollowDeviceSchema }),
  z.object({ type: z.literal('live.unfollow'), id, sessionId, fcmToken: z.string().min(1) }),
  /** Follow every new session of the profile on this phone (or stop). */
  z.object({
    type: z.literal('live.autoFollow'),
    id,
    profileId: z.string().min(1),
    enabled: z.boolean(),
    device: LiveFollowDeviceSchema,
  }),
  /** Refreshes this phone's delivery data and asks for what it follows. */
  z.object({ type: z.literal('live.follows'), id, device: LiveFollowDeviceSchema }),
  z.object({
    type: z.literal('files.search'),
    id,
    sessionId,
    query: z.string(),
    limit: z.number().int().positive().max(100).default(20),
  }),
  z.object({ type: z.literal('commands.list'), id, sessionId }),
  z.object({ type: z.literal('projects.list'), id, profileId: z.string().min(1) }),
  /** Models of the profile's provider (cached by the daemon); `bad_request` for a profile without one. */
  z.object({ type: z.literal('models.list'), id, profileId: z.string().min(1) }),
  /** Whether the profile's provider key is stored, and the credits left. */
  z.object({ type: z.literal('provider.status'), id, profileId: z.string().min(1) }),
  /** Rewrites a dictated transcript through the session's agent CLI; falls back to `text` unchanged. */
  z.object({ type: z.literal('voice.polish'), id, sessionId, text: z.string().min(1) }),
  /** Subdirectories of `path` (`~`, `~/…` or absolute, inside the home folder), filtered by name `prefix`. */
  z.object({
    type: z.literal('directories.list'),
    id,
    path: z.string().min(1),
    prefix: z.string().optional(),
    /** Includes names starting with `.`. */
    hidden: z.boolean().optional(),
    limit: z.number().int().positive().max(MAX_DIRECTORY_LIST_LIMIT).default(DIRECTORY_LIST_LIMIT),
  }),
  z.object({
    type: z.literal('session.start'),
    id,
    profileId: z.string().min(1),
    cwd: z.string().min(1),
    /** Runs Claude Code with `--worktree`: its own git worktree and branch. */
    worktree: z.boolean().optional(),
    /** Model of the new session (`--model <id>`); the profile's provider default when absent. */
    model: z.string().min(1).optional(),
    /** Display name: the session's title at once, and `--name` for agents that take one. */
    name: SessionNameSchema.optional(),
    /** First prompt, run by the agent CLI as soon as it starts (`claude -- <prompt>`); at most 8 KB. */
    prompt: z.string().min(1).optional(),
  }),
  z.object({ type: z.literal('checkout.inspect'), id, profileId: z.string().min(1), cwd: z.string().min(1) }),
  z.object({ type: z.literal('session.resume'), id, profileId: z.string().min(1), sessionId }),
  /** Ends the session gracefully (deny pending, Escape, /exit, then the pane); optional worktree cleanup. */
  z.object({ type: z.literal('session.close'), id, sessionId, worktree: WorktreeActionSchema.optional() }),
  z.object({ type: z.literal('worktree.inspect'), id, sessionId }),
  z.object({ type: z.literal('worktree.cleanup'), id, sessionId, action: WorktreeActionSchema }),
  z.object({ type: z.literal('pane.subscribe'), id, sessionId }),
  /** Shows the session's pane in a terminal on the computer (tray "Open in terminal (tmux)"). */
  z.object({ type: z.literal('pane.focus'), id, sessionId }),
  z.object({ type: z.literal('pane.unsubscribe'), id, sessionId }),
  /** Update info of the daemon; a `channel` is saved to its config first, `force` skips the rate limit. */
  z.object({
    type: z.literal('daemon.update.check'),
    id,
    channel: DaemonUpdateChannelSchema.optional(),
    force: z.boolean().optional(),
  }),
  /** Updates the daemon to the channel's latest version; it restarts at the end. */
  z.object({ type: z.literal('daemon.update.start'), id, channel: DaemonUpdateChannelSchema }),
  /** The daemon's recent rejected requests (type and code only), for "Report a problem". */
  z.object({ type: z.literal('diagnostics.errors'), id }),
  /** The daemon's log files, scrubbed ("Report a problem" → include the computer's logs). */
  z.object({ type: z.literal('diagnostics.logs'), id }),
  /** Status of the computer-side permissions shown on the Permissions screen. */
  z.object({ type: z.literal('machine.permissions'), id }),
  /** Opens a System Settings pane for a denied computer permission (macOS; a no-op elsewhere). */
  z.object({ type: z.literal('machine.openSettingsPane'), id, pane: SettingsPaneSchema }),
  /**
   * Runs a shell command in the session's folder (only when the daemon config allows it); answered
   * with `command.started`, then `command.output` and `command.exit` to this connection only.
   */
  z.object({
    type: z.literal('command.run'),
    id,
    sessionId,
    command: z.string().trim().min(1).max(MAX_COMMAND_LENGTH),
  }),
  /** Kills a run this connection started; answered with `ack` (its `command.exit` follows). */
  z.object({ type: z.literal('command.cancel'), id, runId: z.string().min(1) }),
  z.object({
    type: z.literal('settings.mute'),
    id,
    target: z.enum(['profile', 'session']),
    targetId: z.string().min(1),
    muted: z.boolean(),
  }),
  /** The devices paired with the daemon; answered with `devices.result`. */
  z.object({ type: z.literal('devices.list'), id }),
  /** Unpairs a device (possibly this one): its connections close with 4007; answered with `ack`. */
  z.object({ type: z.literal('devices.revoke'), id, deviceId: z.string().min(1) }),
  /** A paired device's new name (#592); answered with the updated `devices.result`. */
  z.object({
    type: z.literal('devices.rename'),
    id,
    deviceId: z.string().min(1),
    name: z.string().trim().min(1).max(DEVICE_NAME_MAX),
  }),
  /** A single-use pairing code to add another device; answered with `pairing.code`. */
  z.object({ type: z.literal('pairing.create'), id }),
  /** The permission requests waiting now; answered with `permissions.result`. */
  z.object({ type: z.literal('permissions.list'), id }),
  /** The session's working-tree changes against `HEAD`; answered with `changes.result`. */
  z.object({ type: z.literal('changes.list'), id, sessionId }),
  /**
   * Commits exactly `paths` of the change list (after creating `newBranch` when given); answered with
   * `changes.committed`. Refused with `session_busy` while the session runs, unless `force`.
   */
  z.object({
    type: z.literal('changes.commit'),
    id,
    sessionId,
    paths: z.array(z.string().min(1)).min(1),
    message: z.string().trim().min(1).max(10_000),
    newBranch: z.string().min(1).max(200).optional(),
    force: z.boolean().optional(),
  }),
  /** Pushes the current branch to `origin`; answered with `changes.pushed`. Same gate as commit. */
  z.object({ type: z.literal('changes.push'), id, sessionId, force: z.boolean().optional() }),
  /** Pushes, then opens a PR with `gh` against the default branch; answered with `changes.prOpened`. */
  z.object({
    type: z.literal('changes.pr'),
    id,
    sessionId,
    title: z.string().trim().min(1).max(500),
    body: z.string().max(50_000),
    force: z.boolean().optional(),
  }),
  /** A commit message (from `paths`' diff) or a PR title and body, written by the profile's agent CLI. */
  z.object({
    type: z.literal('changes.generate'),
    id,
    sessionId,
    kind: z.enum(['commit', 'pr']),
    paths: z.array(z.string().min(1)).optional(),
  }),
  /** A page of one changed file's diff (only a path of the change list); answered with `changes.diffResult`. */
  z.object({
    type: z.literal('changes.diff'),
    id,
    sessionId,
    path: z.string().min(1),
    offset: z.number().int().nonnegative().optional(),
  }),
  /** The always-allow rules of the computer's settings files; answered with `rules.result`. */
  z.object({ type: z.literal('rules.list'), id }),
  /** Removes an app-created rule from its file (by its rules log ID); answered with `ack`. */
  z.object({ type: z.literal('rules.undo'), id, ruleId: z.string().min(1) }),
  /** Removes a rule from a file `rules.list` lists (any other path: `not_found`); answered with `ack`. */
  z.object({ type: z.literal('rules.delete'), id, file: z.string().min(1), rule: z.string().min(1) }),
  /** The approval log (last 30 days, most recent first); answered with `approvals.result`. */
  z.object({ type: z.literal('approvals.list'), id }),
])

export type ClientMessage = z.infer<typeof ClientMessageSchema>
export type ClientMessageType = ClientMessage['type']
export type ClientMessageOf<T extends ClientMessageType> = Extract<ClientMessage, { type: T }>
type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never
/** Shape accepted by a client `request()`: the `id` is filled in by the client. */
export type ClientRequest = DistributiveOmit<z.input<typeof ClientMessageSchema>, 'id'>
