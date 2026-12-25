import { describe, expect, it } from 'vitest'
import { resolveLocale, textsFor } from '@shared/i18n'

/** Flader teksterne ud til "sti: type", så både nøgler og funktioner sammenlignes. */
function shape(node: object, path = ''): string[] {
  return Object.entries(node).flatMap(([key, value]: [string, unknown]) =>
    typeof value === 'object' && value !== null
      ? shape(value, `${path}${key}.`)
      : [`${path}${key}: ${typeof value}`]
  )
}

function strings(node: object): string[] {
  return Object.values(node).flatMap((value: unknown) => {
    if (typeof value === 'function') return [String(value('A', 'B'))]
    return typeof value === 'object' && value !== null ? strings(value) : [String(value)]
  })
}

describe('sprogvalg', () => {
  it.each([
    ['da-DK', 'da'],
    ['da', 'da'],
    ['DA_dk', 'da'],
    ['en-US', 'en'],
    ['de-DE', 'en'],
    ['', 'en'],
    [undefined, 'en']
  ])('auto med %s giver %s', (system, expected) => {
    expect(resolveLocale('auto', system)).toBe(expected)
  })
  it('lader et bestemt valg gå forud for systemet', () => {
    expect(resolveLocale('en', 'da-DK')).toBe('en')
    expect(resolveLocale('da', 'en-US')).toBe('da')
  })
})

describe('oversættelser', () => {
  it('har præcis de samme nøgler på dansk og engelsk', () => {
    expect(shape(textsFor('en')).sort()).toEqual(shape(textsFor('da')).sort())
  })
  it('har de samme nøgler til guiden, og alle tekster er oversat', () => {
    const [danish, english] = [textsFor('da').onboarding, textsFor('en').onboarding]
    expect(shape(english)).toEqual(shape(danish))
    const same = strings(english).filter((text) => strings(danish).includes(text))
    expect(same).toEqual([])
  })
  it('har ingen tomme tekster og ingen danske bogstaver på engelsk', () => {
    for (const locale of ['da', 'en'] as const) {
      expect(strings(textsFor(locale)).every((text) => text.trim() !== '')).toBe(true)
    }
    expect(strings(textsFor('en')).filter((text) => /[æøå]/i.test(text))).toEqual([])
  })
})
