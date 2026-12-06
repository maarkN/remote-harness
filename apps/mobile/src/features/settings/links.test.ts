import { LOCALES } from '@remote-harness/protocol'
import { describe, expect, it } from 'vitest'
import { STORE_METADATA } from '../../../store/metadata'
import { privacyPolicyUrl } from './links'

describe('privacyPolicyUrl', () => {
  it.each(LOCALES)('is the privacy policy of the %s store listing', (locale) => {
    expect(privacyPolicyUrl(locale)).toBe(STORE_METADATA[locale].privacyUrl)
  })
})
