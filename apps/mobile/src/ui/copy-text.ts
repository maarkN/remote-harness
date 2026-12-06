import * as Clipboard from 'expo-clipboard'
import * as Haptics from 'expo-haptics'
import { useEffect, useRef, useState } from 'react'
import { AccessibilityInfo } from 'react-native'
import { showStatus } from '@/core/feedback/status-store'

const COPIED_MS = 1500

/**
 * Copies to the clipboard and confirms without blocking. A copy whose button swaps its icon for a
 * check (`useCopied`) gets a haptic and an accessibility announcement; with `toast` (a menu item,
 * nothing on screen to change) the transient status says it instead, haptic included (#655).
 */
export async function copyText(value: string, copied: string, { toast = false } = {}): Promise<boolean> {
  const ok = await Clipboard.setStringAsync(value).catch(() => false)
  if (!ok) return false
  if (toast) {
    showStatus({ message: copied, tone: 'success' })
    return true
  }
  void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined)
  AccessibilityInfo.announceForAccessibility(copied)
  return true
}

/** "Just copied" flag for swapping a copy icon for a check (and its label for "Copied"). */
export function useCopied() {
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const flash = () => {
    clearTimeout(timer.current)
    setCopied(true)
    timer.current = setTimeout(() => setCopied(false), COPIED_MS)
  }
  return { copied, flash }
}
