import type { TFunction } from '@/core/i18n/create'
import type { ColorScheme } from '@/core/theme/palettes'
import { FAMILY_THEMES, resolveThemeName, THEME_FAMILIES, type ThemeFamily } from '@/core/theme/resolve'

/** One row of the theme picker modal (#667): a family, with the names of its dark and light halves. */
export type ThemeRow = {
  family: ThemeFamily
  label: string
  /** "Mocha · Latte". */
  halves: string
  selected: boolean
}

export function themeFamilyName(family: ThemeFamily, t: TFunction): string {
  return t(`settings.themeFamilies.${family}`)
}

/** Rows for the picker modal, one per family, in display order. */
export function themeRows(family: ThemeFamily, t: TFunction): ThemeRow[] {
  return THEME_FAMILIES.map((choice) => ({
    family: choice,
    label: themeFamilyName(choice, t),
    halves: [FAMILY_THEMES[choice].dark, FAMILY_THEMES[choice].light]
      .map((name) => t(`settings.themeHalves.${name}`))
      .join(' · '),
    selected: choice === family,
  }))
}

/** "Theme · Catppuccin": the Appearance card's select row label. */
export function themeRowLabel(family: ThemeFamily, t: TFunction): string {
  return t('settings.theme', { theme: themeFamilyName(family, t) })
}

/** "Mocha now · follows the system": the half on screen, under the row label. */
export function themeRowDetail(family: ThemeFamily, system: ColorScheme, t: TFunction): string {
  return t('settings.themeNow', { theme: t(`settings.themeHalves.${resolveThemeName(family, system)}`) })
}
