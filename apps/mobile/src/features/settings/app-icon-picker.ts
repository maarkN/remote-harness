import type { TFunction } from '@/core/i18n/create'
import type { ThemeFamily } from '@/core/theme/resolve'
import { APP_ICON_PREFERENCES, type AppIconPreference, FAMILY_ICONS } from './app-icon'

/**
 * Which preview PNG a choice shows: itself, or (for `matchTheme`) the picked family's icon (#667):
 * the original one with Remote Harness.
 */
export function appIconPreviewKey(
  choice: AppIconPreference,
  family: ThemeFamily,
): Exclude<AppIconPreference, 'matchTheme'> {
  return choice === 'matchTheme' ? FAMILY_ICONS[family] : choice
}

function appIconChoiceLabel(choice: AppIconPreference, t: TFunction): string {
  if (choice === 'matchTheme') return t('settings.appIcon.matchTheme')
  if (choice === 'original') return t('settings.appIcon.original')
  return t(`settings.themes.${choice}`)
}

export type AppIconRow = { choice: AppIconPreference; label: string; selected: boolean }

/** Rows for the picker modal, in display order (Match theme first). */
export function appIconRows(preference: AppIconPreference, t: TFunction): AppIconRow[] {
  return APP_ICON_PREFERENCES.map((choice) => ({
    choice,
    label: appIconChoiceLabel(choice, t),
    selected: choice === preference,
  }))
}

/** "App icon · Dracula": the card's select row label and accessibility label. */
export function appIconRowLabel(preference: AppIconPreference, t: TFunction): string {
  return t('settings.appIcon.row', { icon: appIconChoiceLabel(preference, t) })
}
