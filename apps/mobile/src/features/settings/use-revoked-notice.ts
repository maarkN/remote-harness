import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useConnectionStore } from '@/core/connection'
import { showStatus } from '@/core/feedback/status-store'

/**
 * Says once that another device revoked this one on a computer (that computer is gone for it),
 * without an alert (#655): when other computers remain, the transient status once the app moved on
 * to one of them; when none does, the pairing screen shows it as a card (`RevokedCard`).
 */
export function useRevokedNotice(): void {
  const { t } = useTranslation()
  const revokedFrom = useConnectionStore((s) => s.revokedFrom)
  // Still on the revoked computer until forgetting it lands.
  const forgetting = useConnectionStore((s) => s.status === 'unauthorized')
  const another = useConnectionStore((s) => s.credentials !== null)
  useEffect(() => {
    if (!revokedFrom || forgetting || !another) return
    showStatus({
      message: t('computers.revokedTitle'),
      detail: t('computers.revokedBody', { name: revokedFrom }),
    })
    useConnectionStore.getState().dismissRevoked()
  }, [revokedFrom, forgetting, another, t])
}
