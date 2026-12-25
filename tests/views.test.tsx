import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { t } from '@shared/i18n'
import { defaultSettings } from '@shared/settings'
import type { OverlayState, SettingsSnapshot } from '@shared/types'
import type { ScreenShieldApi } from '../src/preload/api'
import { shieldBackground } from '../src/renderer/components/shield-surface'
import { OverlayView } from '../src/renderer/overlay/overlay-view'
import { SettingsView } from '../src/renderer/settings/settings-view'

const api = {} as ScreenShieldApi

const overlay = (over: Partial<OverlayState> = {}): string => {
  const state: OverlayState = {
    editing: false,
    visible: true,
    shields: [{ id: 'a', x: 10, y: 20, width: 300, height: 200 }],
    effectiveStyle: 'solid',
    nativeFallback: false,
    tintColor: '#1f4e5f',
    tintStrength: 25,
    label: 'Mærkat',
    plan: 'free',
    canAddShield: false,
    hotkeyLabel: '⇧⌘H',
    ...over
  }
  return renderToStaticMarkup(<OverlayView state={state} api={api.overlay} />)
}

const snapshot: SettingsSnapshot = {
  settings: defaultSettings('Command+Shift+H'),
  hotkey: { accelerator: 'Command+Shift+H', registered: true },
  hotkeyLabel: '⇧⌘H',
  license: { plan: 'free', maskedKey: null, configured: false, devOverride: false, problem: null },
  platform: 'macos',
  nativeBlur: { supported: true },
  osFocus: 'needs-setup',
  version: '1.0.0'
}
const settings = (over: Partial<SettingsSnapshot> = {}): string =>
  renderToStaticMarkup(<SettingsView snapshot={{ ...snapshot, ...over }} api={api.settings} />)

describe('overlay', () => {
  it('viser kun skjolde i passiv tilstand', () => {
    const html = overlay()
    expect(html).toContain('Mærkat')
    expect(html).not.toContain(t.overlay.help)
    expect(html).not.toContain('<button')
  })
  it('viser ramme, hjælp, luk-knap og fire håndtag i redigering', () => {
    const html = overlay({ editing: true })
    expect(html).toContain(t.overlay.help)
    expect(html).toContain(`aria-label="${t.overlay.removeShield}"`)
    expect(html.split(`title="${t.overlay.resizeShield}"`)).toHaveLength(5)
  })
  it('skjuler skjolde, når de er slået fra', () => {
    expect(overlay({ visible: false })).not.toContain('data-shield')
  })
  it('bruger aldrig gennemsigtige farver i solid og mønster', () => {
    for (const style of ['solid', 'pattern'] as const) {
      for (const tintStrength of [0, 50, 100]) {
        const css = shieldBackground({ style, tintColor: '#102030', tintStrength, label: null })
        expect(css.backgroundColor).toMatch(/^#[0-9a-f]{6}$/)
        expect(css.backgroundImage).not.toMatch(/rgba|transparent|#[0-9a-f]{8}/)
      }
    }
  })
})

describe('indstillinger', () => {
  it('viser alle fire afsnit', () => {
    const html = settings()
    for (const { title } of [
      t.settings.hotkey,
      t.settings.appearance,
      t.settings.silent,
      t.settings.license
    ]) {
      expect(html).toContain(title)
    }
    expect(html).toContain(t.settings.silent.osStatus['needs-setup'])
  })
  it('forklarer fallback, når systemsløring mangler', () => {
    const base = snapshot.settings
    const html = settings({
      settings: { ...base, appearance: { ...base.appearance, style: 'native' } },
      nativeBlur: { supported: false, reason: 'windows-too-old' }
    })
    expect(html).toContain(t.settings.appearance.nativeUnsupported['windows-too-old'])
  })
})
