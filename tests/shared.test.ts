import { describe, expect, it } from 'vitest'
import { acceleratorFromKey, formatAccelerator, isValidAccelerator } from '@shared/accelerator'
import { clampRect, isRect, moveRect, rectFromPoints, resizeRect } from '@shared/geometry'
import { allowedPatch, appearanceForPlan, PLAN_RULES } from '@shared/plans'
import { defaultSettings, parseSettings } from '@shared/settings'

const bounds = { width: 1000, height: 800 }
const min = { width: 56, height: 40 }
const key = (over: object) => ({
  key: 'h',
  code: 'KeyH',
  metaKey: false,
  ctrlKey: false,
  altKey: false,
  shiftKey: false,
  ...over
})

describe('geometri', () => {
  it('tegner i alle retninger', () => {
    expect(rectFromPoints({ x: 90, y: 80 }, { x: 10, y: 20 })).toEqual({
      x: 10,
      y: 20,
      width: 80,
      height: 60
    })
  })
  it('holder skjolde på skærmen og over mindstemålet', () => {
    expect(clampRect({ x: 990, y: -5, width: 5, height: 5 }, bounds, min)).toEqual({
      x: 944,
      y: 0,
      width: 56,
      height: 40
    })
    expect(moveRect({ x: 0, y: 0, width: 100, height: 100 }, 5000, 5000, bounds)).toMatchObject({
      x: 900,
      y: 700
    })
  })
  it.each([
    [{ x: 5000, y: 5000, width: 200, height: 100 }],
    [{ x: -5000, y: -5000, width: 200, height: 100 }],
    [{ x: 300, y: 300, width: 9000, height: 9000 }],
    [{ x: 0.4, y: 799.6, width: 0, height: 0 }]
  ])('klemmer %j helt ind på en mindre skærm', (rect) => {
    const small = { width: 640, height: 360 }
    const { x, y, width, height } = clampRect(rect, small, min)
    expect(x).toBeGreaterThanOrEqual(0)
    expect(y).toBeGreaterThanOrEqual(0)
    expect(x + width).toBeLessThanOrEqual(small.width)
    expect(y + height).toBeLessThanOrEqual(small.height)
    expect(width).toBeGreaterThanOrEqual(min.width)
    expect(height).toBeGreaterThanOrEqual(min.height)
  })
  it('lader det modsatte hjørne ligge fast', () => {
    const rect = { x: 100, y: 100, width: 200, height: 200 }
    expect(resizeRect(rect, 'nw', 500, 500, bounds, min)).toEqual({
      x: 244,
      y: 260,
      width: 56,
      height: 40
    })
    expect(resizeRect(rect, 'se', 5000, 10, bounds, min)).toEqual({
      x: 100,
      y: 100,
      width: 900,
      height: 210
    })
  })
  it('afviser ugyldige rektangler fra IPC', () => {
    expect(isRect({ x: 0, y: 0, width: Number.NaN, height: 1 })).toBe(false)
    expect(isRect(null)).toBe(false)
  })
})

describe('genvejstaster', () => {
  it('oversætter tastetryk', () => {
    expect(acceleratorFromKey(key({ metaKey: true, shiftKey: true, key: 'H' }), 'macos')).toBe(
      'Command+Shift+H'
    )
    expect(acceleratorFromKey(key({ altKey: true, key: '˙' }), 'macos')).toBe('Alt+H')
    expect(
      acceleratorFromKey(key({ ctrlKey: true, shiftKey: true, key: '!', code: 'Digit1' }), 'windows')
    ).toBe('Control+Shift+1')
  })
  it('afviser taster, der ville kapre almindelig skrivning', () => {
    expect(acceleratorFromKey(key({}), 'macos')).toBeNull()
    expect(acceleratorFromKey(key({ shiftKey: true }), 'macos')).toBeNull()
    expect(acceleratorFromKey(key({ key: 'Shift', code: 'ShiftLeft', ctrlKey: true }), 'macos')).toBeNull()
    expect(acceleratorFromKey(key({ metaKey: true }), 'windows')).toBeNull()
    expect(isValidAccelerator('Shift+H')).toBe(false)
    expect(isValidAccelerator('Command+Command+H')).toBe(false)
  })
  it('viser genvejen som på platformen', () => {
    expect(formatAccelerator('Command+Shift+H', 'macos')).toBe('⇧⌘H')
    expect(formatAccelerator('Control+Shift+H', 'windows')).toBe('Ctrl+Shift+H')
  })
})

describe('indstillinger', () => {
  const defaults = defaultSettings('Command+Shift+H')
  it('giver gamle indstillinger uden sprog værdien auto og bevarer resten', () => {
    const { language: _, ...old } = {
      ...defaults,
      hotkey: 'Command+K',
      silentMode: true,
      appearance: { ...defaults.appearance, customLabel: 'Løntal' }
    }
    expect(parseSettings(old, defaults)).toEqual({ ...old, language: 'auto' })
  })
  it('bevarer et gyldigt sprog og afviser et ukendt', () => {
    expect(parseSettings({ language: 'da' }, defaults).language).toBe('da')
    expect(parseSettings({ language: 'fr' }, defaults).language).toBe('auto')
  })
  it('bruger standard for manglende og ugyldige felter', () => {
    expect(parseSettings(undefined, defaults)).toEqual(defaults)
    expect(
      parseSettings(
        { hotkey: 'x', silentMode: true, appearance: { style: 'glass', tintStrength: 900 } },
        defaults
      )
    ).toEqual({
      ...defaults,
      silentMode: true,
      appearance: { ...defaults.appearance, tintStrength: 100 }
    })
  })
})

describe('Free og Pro', () => {
  const { appearance } = defaultSettings('Command+Shift+H')
  const custom = { ...appearance, style: 'pattern' as const, customLabel: 'Løntal' }
  it('giver Free ét skjold, standardstilen og ingen egen tekst', () => {
    expect(PLAN_RULES.free.maxShields).toBe(1)
    expect(appearanceForPlan(custom, 'free')).toEqual({ ...custom, style: 'solid', customLabel: '' })
    expect(allowedPatch({ style: 'native', customLabel: 'x', tintStrength: 5 }, 'free')).toEqual({
      tintStrength: 5
    })
  })
  it('giver Pro ubegrænsede skjolde, alle stile og egen tekst', () => {
    expect(PLAN_RULES.pro.maxShields).toBe(Number.POSITIVE_INFINITY)
    expect(PLAN_RULES.pro.styles).toEqual(['solid', 'native', 'pattern'])
    expect(appearanceForPlan(custom, 'pro')).toEqual(custom)
    expect(allowedPatch({ style: 'native', customLabel: 'x' }, 'pro')).toEqual({
      style: 'native',
      customLabel: 'x'
    })
  })
})
