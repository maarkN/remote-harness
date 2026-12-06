import { router } from 'expo-router'
import { useEffect } from 'react'
import { type QuickActionEvent, VoiceAssistant } from '../../../modules/voice-assistant'
import { requestStateFilter } from '../sessions/filter-request'
import { openSession } from '../sessions/open-session'
import { quickActionTarget } from './quick-actions'

function handle(action: QuickActionEvent | null): void {
  const target = quickActionTarget(action)
  if (!target) return
  switch (target.kind) {
    case 'newSession':
      router.push('/new')
      return
    case 'waiting':
      // The list, filtered to the sessions waiting for the user.
      requestStateFilter('waiting')
      router.navigate('/')
      return
    case 'session':
      openSession(target.sessionId)
  }
}

/**
 * Home Screen quick actions (iOS, #666): the one that launched the app, then each one picked while it
 * runs. Mounted with the paired screens; a no-op on Android and on builds without them.
 */
export function useQuickActions(): void {
  useEffect(() => {
    const native = VoiceAssistant
    if (!native?.takeQuickAction) return
    const subscription = native.addListener('onQuickAction', handle)
    handle(native.takeQuickAction())
    return () => subscription.remove()
  }, [])
}
