/** Taps on the version that turn developer mode on or off (#660), as on Android's build number. */
export const DEVELOPER_TAPS = 7
/** The taps must come this close to each other, or the count starts over. */
export const DEVELOPER_TAP_GAP_MS = 1_500

export type TapCount = { count: number; at: number }

/**
 * One more tap on the version: the new count, and whether it reached `DEVELOPER_TAPS` (the count
 * then starts over). A pause longer than `DEVELOPER_TAP_GAP_MS` starts a new count.
 */
export function countTap(previous: TapCount | null, now: number): { next: TapCount; toggled: boolean } {
  const count = previous && now - previous.at <= DEVELOPER_TAP_GAP_MS ? previous.count + 1 : 1
  if (count >= DEVELOPER_TAPS) return { next: { count: 0, at: now }, toggled: true }
  return { next: { count, at: now }, toggled: false }
}

/**
 * Whether Settings → App shows the developer details — the runtime, the update id and channel with
 * its chooser, and the performance numbers: in developer mode, in development builds, and while the
 * app follows the development channel (so there is always a way back to production).
 */
export function showDeveloperDetails(developerMode: boolean, devBuild: boolean, channel: string): boolean {
  return developerMode || devBuild || channel === 'development'
}
