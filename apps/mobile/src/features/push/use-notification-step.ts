import { useEffect, useState } from 'react'
import { useConnectionStore } from '@/core/connection'
import { loadMessaging } from './firebase'
import { readPushPermission } from './permission'
import { notificationStepDue } from './permission-logic'
import { usePushSettings } from './push-settings-store'
import type { PushPermission } from './push-state'

/**
 * Where Name this device goes next (#656): the Notifications step when it is due, else the session
 * list. The permission is read (never asked) on mount; until it answers the step is skipped.
 */
export function useAfterNameRoute(): '/notifications-intro' | '/' {
  const enabled = usePushSettings((s) => s.enabled)
  const demo = useConnectionStore((s) => s.demo)
  const [firebase] = useState(() => loadMessaging() !== null)
  const [permission, setPermission] = useState<PushPermission>('unknown')

  useEffect(() => {
    let active = true
    void readPushPermission().then((read) => {
      if (active) setPermission(read)
    })
    return () => {
      active = false
    }
  }, [])

  return notificationStepDue({ enabled, firebase, demo, permission }) ? '/notifications-intro' : '/'
}
