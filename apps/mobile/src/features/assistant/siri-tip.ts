import type { Locale } from '@remote-harness/protocol'
import { SHORTCUT_PHRASES } from '../../../modules/voice-assistant/app-intents/strings'

/** The app's name as Siri says it in the phrases (`{applicationName}`). */
const APP_NAME = 'Remote Harness'

/** The phrases the tip suggests, one per action (the same App Shortcuts phrases Siri knows). */
const TIP_PHRASES = [
  'What’s waiting in {applicationName}',
  'Answer {applicationName}',
  'Reply in {applicationName}',
] as const

/**
 * The phrases to say to Siri in the app's language (#666), from the App Shortcuts catalog so the tip
 * never suggests a phrase Siri does not know.
 */
export function siriTipPhrases(locale: Locale): string[] {
  return TIP_PHRASES.map((phrase) => {
    const texts = SHORTCUT_PHRASES[phrase]
    const text = locale === 'pt-BR' ? texts?.['pt-BR'] : locale === 'es-ES' ? texts?.es : phrase
    return (text ?? phrase).replace('{applicationName}', APP_NAME)
  })
}
