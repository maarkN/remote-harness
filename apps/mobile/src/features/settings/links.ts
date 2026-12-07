import type { Locale } from '@remote-harness/protocol'

/** The documentation's home; the site answers in the visitor's language. */
export const DOCS_URL = 'https://remoteharness.app/docs'

/** The site's path segment for each app language (`/<segment>/docs/…`). */
const SITE_LANGUAGE: Record<Locale, string> = { 'en-US': 'en', 'pt-BR': 'pt-br', 'es-ES': 'es' }

/**
 * The privacy policy in the app language: the same page the store listings link as their privacy
 * policy URL (`store/metadata.ts`), which App Review guideline 5.1.1(i) wants reachable in the app.
 */
export function privacyPolicyUrl(locale: Locale): string {
  return `https://remoteharness.app/${SITE_LANGUAGE[locale]}/docs/privacy/`
}
