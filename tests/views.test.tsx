import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { textsFor } from '@shared/i18n'
import { defaultSettings } from '@shared/settings'
import type { OnboardingState, OverlayState, SettingsSnapshot } from '@shared/types'
import type { ScreenShieldApi } from '../src/preload/api'
import { shieldBackground } from '../src/renderer/components/shield-surface'
import { OverlayView } from '../src/renderer/overlay/overlay-view'
import { OnboardingView } from '../src/renderer/onboarding/onboarding-view'
import { SettingsView } from '../src/renderer/settings/settings-view'

const t = textsFor('da')
const api = {} as ScreenShieldApi

const overlay = (over: Partial<OverlayState> = {}): string => {
  const state: OverlayState = {
    locale: 'da',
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
  locale: 'da',
  settings: defaultSettings('Command+Shift+H'),
  hotkey: { accelerator: 'Command+Shift+H', registered: true },
  hotkeyLabel: '⇧⌘H',
  license: { plan: 'free', maskedKey: null, deviceName: null, configured: false, devOverride: false, problem: null },
  platform: 'macos',
  nativeBlur: { supported: true },
  osFocus: 'needs-setup',
  loginItem: 'off',
  profiles: [],
  shieldCount: 0,
  update: { state: 'idle' },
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
  it('viser engelske tekster', () => {
    const { overlay: text } = textsFor('en')
    const html = overlay({ editing: true, locale: 'en' })
    expect(html).toContain(text.help)
    expect(html).toContain(`aria-label="${text.removeShield}"`)
    expect(html).not.toContain(t.overlay.help)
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

describe('guiden', () => {
  const guide = (step: number, over: Partial<OnboardingState> = {}): string => {
    const state: OnboardingState = {
      locale: 'da',
      platform: 'macos',
      hotkeyLabel: '⇧⌘H',
      hotkeyKeys: ['⇧', '⌘', 'H'],
      hotkeyRegistered: true,
      ...over
    }
    return renderToStaticMarkup(<OnboardingView state={state} api={api.onboarding} initialStep={step} />)
  }
  it.each(['da', 'en'] as const)('viser tre trin med de rigtige knapper på %s', (locale) => {
    const text = textsFor(locale).onboarding
    const [first, second, third] = [0, 1, 2].map((step) => guide(step, { locale })) as [string, string, string]
    expect(first).toContain(text.next)
    expect(first).not.toContain(`>${text.back}<`)
    expect(second).toContain(`>${text.back}<`)
    expect(second).toContain(text.next)
    expect(third).toContain(`>${text.back}<`)
    expect(third).toContain(text.finish)
    expect(first).toContain(text.progress(1, 3))
    for (const part of [text.draw.dragBody, text.draw.clickBody, text.draw.profilesBody, '>Pro<']) {
      expect(second).toContain(part)
    }
    expect(third).toContain(text.share.warning)
    for (const app of ['Teams', 'Zoom', 'Google Meet']) expect(third).toContain(app)
  })
  it('viser brugerens egen genvej og det rigtige sted for ikonet', () => {
    const text = t.onboarding.start
    expect(guide(0)).toContain('>⌘</kbd>')
    expect(guide(0)).toContain(text.trayMac)
    const windows = guide(0, { platform: 'windows', hotkeyKeys: ['Ctrl', 'Alt', 'K'] })
    expect(windows).toContain('>Alt</kbd>')
    expect(windows).toContain(text.trayWindows)
    expect(guide(0, { hotkeyRegistered: false })).toContain(text.hotkeyTaken)
  })
  it('kan åbnes igen fra indstillingerne', () => {
    expect(settings()).toContain(t.settings.showGuide)
    expect(settings({ locale: 'en' })).toContain(textsFor('en').settings.showGuide)
  })
})

describe('indstillinger', () => {
  it('viser alle ni afsnit', () => {
    const html = settings()
    for (const { title } of [
      t.settings.language,
      t.settings.hotkey,
      t.settings.appearance,
      t.settings.profiles,
      t.settings.silent,
      t.settings.startup,
      t.settings.updates,
      t.settings.license,
      t.settings.diagnostics
    ]) {
      expect(html).toContain(title)
    }
    expect(html).toContain(t.settings.silent.osStatus['needs-setup'])
  })
  it('skifter tekster, men beholder brugerens egen mærkat', () => {
    const en = textsFor('en')
    const base = snapshot.settings
    const pro = { ...snapshot.license, plan: 'pro' as const }
    const appearance = { ...base.appearance, customLabel: 'Løntal' }
    const english = settings({ locale: 'en' })
    expect(english).toContain(en.settings.appearance.shareWarning)
    expect(english).toContain(en.shield.defaultLabel)
    expect(english).not.toContain(t.shield.defaultLabel)
    const custom = settings({ locale: 'en', license: pro, settings: { ...base, appearance } })
    expect(custom).toContain('value="Løntal"')
    expect(custom).toContain(`placeholder="${en.shield.defaultLabel}"`)
  })
  it('låser Pro-stile og viser priser i Free', () => {
    const html = settings()
    expect(html.match(/type="radio"[^>]*disabled/g)).toHaveLength(2)
    expect(html).toContain(t.settings.appearance.stylesPro)
    expect(html).toContain('Pro Monthly: 4,99 USD pr. måned')
    expect(html).toContain('Pro Yearly: 30 USD pr. år')
    expect(html).toContain('Pro Lifetime til version 1.x: 60 USD')
    expect(settings({ locale: 'en' })).toContain('Pro Monthly: 4.99 USD per month')
  })
  it('åbner alle stile og skjuler priser i Pro', () => {
    const license = { ...snapshot.license, plan: 'pro' as const, maskedKey: '••••1234', deviceName: 'ScreenShield macos ab12' }
    const html = settings({ license })
    expect(html).not.toMatch(/type="radio"[^>]*disabled/)
    expect(html).not.toContain(t.settings.license.upgradeTitle)
    expect(html).toContain('ScreenShield macos ab12')
    expect(html).toContain('op til 3 enheder')
  })
  it.each(['da', 'en'] as const)('viser knapperne til fejlfinding på %s', (locale) => {
    const text = textsFor(locale).settings.diagnostics
    const html = settings({ locale })
    expect(html).toContain(text.copy)
    expect(html).toContain(text.openLogs)
  })
  it('låser profiler i Free og fortæller, at gemte profiler er bevaret', () => {
    const text = t.settings.profiles
    const profiles = [{ id: 'a', name: 'Kundedemo', shieldCount: 2 }]
    const free = settings({ profiles, shieldCount: 1 })
    expect(free).toContain(text.proRequired)
    expect(free).toContain(text.kept(1))
    expect(free).not.toContain('Kundedemo')
    expect(free).not.toContain('id="profile-name"')

    const license = { ...snapshot.license, plan: 'pro' as const }
    const pro = settings({ license, profiles, shieldCount: 1 })
    for (const part of ['Kundedemo', text.shields(2), text.activate, text.rename, text.delete]) {
      expect(pro).toContain(part)
    }
    expect(pro).not.toContain(text.proRequired)
    expect(settings({ license })).toContain(text.results['no-shields'])
  })
  it('viser den rigtige knap og besked for hver opdateringsstatus', () => {
    const text = t.settings.updates
    const buttons = [text.check, text.checking, text.download, text.install, text.confirmInstall]
    const shown = (update: SettingsSnapshot['update']) => {
      const html = settings({ update })
      return { html, buttons: buttons.filter((label) => html.includes(`>${label}</button>`)) }
    }
    const version = '1.1.0'
    expect(shown({ state: 'idle' }).buttons).toEqual([text.check])
    expect(shown({ state: 'checking' }).buttons).toEqual([text.checking])
    expect(shown({ state: 'up-to-date' }).html).toContain(text.upToDate)
    expect(shown({ state: 'available', version }).buttons).toEqual([text.check, text.download])
    expect(shown({ state: 'downloading', version, percent: 40 })).toMatchObject({ buttons: [] })
    expect(shown({ state: 'downloading', version, percent: 40 }).html).toContain('40 %')
    // Genstart kræver en bekræftelse mere, fordi skjoldene forsvinder.
    expect(shown({ state: 'ready', version }).buttons).toEqual([text.install])
    expect(shown({ state: 'installing', version })).toMatchObject({ buttons: [] })
    expect(shown({ state: 'error', error: 'network' }).html).toContain(text.errors.network)
    expect(shown({ state: 'unsupported' }).html).toContain(text.unsupported)
    expect(shown({ state: 'not-configured' }).html).toContain(text.notConfigured)
  })
  it('viser Start ved login efter systemets status', () => {
    const text = t.settings.startup
    const toggles = (html: string) => html.match(/<input type="checkbox"[^>]*>/g) ?? []
    expect(settings()).toContain(text.description)
    const unsupported = settings({ loginItem: 'unsupported' })
    expect(unsupported).toContain(text.unsupported)
    expect(toggles(unsupported).filter((input) => input.includes('disabled=""'))).toHaveLength(1)
    expect(settings({ loginItem: 'needs-approval' })).toContain(text.needsApproval)
    expect(settings({ loginItem: 'on', locale: 'en' })).toContain(textsFor('en').settings.startup.toggle)
  })
  it('forklarer fallback, når systemsløring mangler', () => {
    const base = snapshot.settings
    const html = settings({
      license: { ...snapshot.license, plan: 'pro' },
      settings: { ...base, appearance: { ...base.appearance, style: 'native' } },
      nativeBlur: { supported: false, reason: 'windows-too-old' }
    })
    expect(html).toContain(t.settings.appearance.nativeUnsupported['windows-too-old'])
  })
})
