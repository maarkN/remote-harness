import { type NativeModule, requireOptionalNativeModule } from 'expo'

/** A request from a voice assistant: `payload` is parsed by `src/features/assistant/handler.ts`. */
export type VoiceAssistantRequestEvent = {
  id: string
  payload: unknown
  /** The intent brought the app to the foreground to finish (the app was not running). */
  foreground: boolean
}

export type VoiceAssistantReply = { ok: boolean; message: string; requestId?: string; sessionId?: string }

/** A Home Screen quick action (iOS, #666): `newSession`, `waiting` or `session` with its `url`. */
export type QuickActionEvent = { type: string; url: string }

type Events = {
  onRequest: (event: VoiceAssistantRequestEvent) => void
  onQuickAction: (event: QuickActionEvent) => void
}

declare class VoiceAssistantModule extends NativeModule<Events> {
  complete(id: string, reply: VoiceAssistantReply): void
  /** Sessions offered to Siri; iOS also shows the first two as quick actions, Android as launcher shortcuts. */
  setSessions(json: string): void
  /** iOS: the quick action that launched the app, once; absent on Android and on older builds. */
  takeQuickAction?(): QuickActionEvent | null
}

/**
 * `null` on binaries built before the module (an over-the-air update). On Android only `setSessions`
 * does something: it publishes the launcher shortcuts.
 */
export const VoiceAssistant = requireOptionalNativeModule<VoiceAssistantModule>('VoiceAssistant')
