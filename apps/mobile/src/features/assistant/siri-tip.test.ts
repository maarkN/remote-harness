import { describe, expect, test } from 'vitest'
import { siriTipPhrases } from './siri-tip'

describe('Siri tip (#666)', () => {
  test('the App Shortcuts phrases in the app language, with the app name', () => {
    expect(siriTipPhrases('en-US')).toEqual([
      'What’s waiting in Remote Harness',
      'Answer Remote Harness',
      'Reply in Remote Harness',
    ])
    expect(siriTipPhrases('pt-BR')[0]).toBe('O que está esperando no Remote Harness')
    expect(siriTipPhrases('es-ES')[2]).toBe('Responder en Remote Harness')
  })
})
