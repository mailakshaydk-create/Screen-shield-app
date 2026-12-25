export interface Rect {
  x: number
  y: number
  width: number
  height: number
}

export interface Size {
  width: number
  height: number
}

export interface Shield extends Rect {
  id: string
}

export type ShieldStyle = 'solid' | 'native' | 'pattern'

export interface Appearance {
  style: ShieldStyle
  /** Hex-farve, #rrggbb. */
  tintColor: string
  /** 0-100. Styrer kun farven, aldrig dækningen: solid og mønster er altid 100 % dækkende. */
  tintStrength: number
  showLabel: boolean
  /** Bruges kun i Pro. Tom streng = standardteksten. */
  customLabel: string
}

/** De sprog, appen er oversat til. */
export type Locale = 'da' | 'en'
/** auto følger systemets sprog. */
export type LanguagePreference = 'auto' | Locale

export interface Settings {
  language: LanguagePreference
  hotkey: string
  appearance: Appearance
  silentMode: boolean
  /** false, indtil brugeren har afsluttet eller lukket guiden. Så længe åbner den ved opstart. */
  hasCompletedOnboarding: boolean
  /** Slået fra som standard. Der hentes aldrig noget, før brugeren beder om det. */
  autoCheckUpdates: boolean
}

export type PlatformId = 'macos' | 'windows' | 'other'

export type NativeBlurSupport =
  | { supported: true }
  | { supported: false; reason: 'unsupported-platform' | 'windows-too-old' | 'reduced-transparency' }

/**
 * ready: OS-hooken er sat op og kan kaldes.
 * needs-setup: platformen kan understøttes, men brugeren mangler opsætning.
 * unsupported: der findes ingen officiel API til formålet.
 */
export type OsFocusStatus = 'ready' | 'needs-setup' | 'unsupported'
export type OsFocusResult = 'applied' | 'not-applied' | 'failed'

/**
 * Start ved login, som systemet melder den.
 * needs-approval: macOS venter på, at brugeren godkender appen i Systemindstillinger.
 * unsupported: udvikling eller et system uden understøttelse.
 */
export type LoginItemStatus = 'on' | 'off' | 'needs-approval' | 'unsupported'

export interface HotkeyStatus {
  accelerator: string
  registered: boolean
}

export type HotkeyChangeResult = 'ok' | 'invalid' | 'conflict'

export type Plan = 'free' | 'pro'

export interface LicenseView {
  plan: Plan
  /** Maskeret nøgle. Den fulde nøgle forlader aldrig main-processen. */
  maskedKey: string | null
  /** Enhedens navn hos betalingsudbyderen, så brugeren kan kende den igen dér. */
  deviceName: string | null
  /** Udbyderens offentlige ID'er er bygget ind, så nøgler kan aktiveres. */
  configured: boolean
  devOverride: boolean
  problem: 'expired' | 'revoked' | 'invalid' | 'needs-online-check' | null
}

export type LicenseError =
  | 'not-configured'
  | 'empty-key'
  | 'invalid-key'
  | 'activation-limit'
  | 'expired'
  | 'revoked'
  | 'refused'
  | 'wrong-product'
  | 'network'
  | 'timeout'
  | 'unavailable'
  | 'busy'

export type LicenseActionResult = { ok: true } | { ok: false; error: LicenseError }

/** Det, indstillingsvinduet behøver at vide om en gemt profil. */
export interface ProfileView {
  id: string
  name: string
  shieldCount: number
}

/** moved: profilen er aktiv, men en af dens skærme mangler, så skjolde ligger på en anden skærm. */
export type ProfileResult =
  | 'ok'
  | 'moved'
  | 'pro-required'
  | 'no-shields'
  | 'invalid-name'
  | 'duplicate-name'
  | 'limit'
  | 'not-found'
  | 'failed'

export interface OverlayState {
  locale: Locale
  editing: boolean
  visible: boolean
  shields: Shield[]
  /** Den stil, der faktisk vises, efter eventuel fallback. */
  effectiveStyle: ShieldStyle
  nativeFallback: boolean
  tintColor: string
  tintStrength: number
  label: string | null
  plan: Plan
  canAddShield: boolean
  hotkeyLabel: string
}

/**
 * unsupported: udvikling eller et system uden opdateringer.
 * not-configured: udgivelsesstedet er ikke udfyldt i electron-builder.yml.
 */
export type UpdateStatus =
  | { state: 'unsupported' | 'not-configured' | 'idle' | 'checking' | 'up-to-date' }
  | { state: 'available' | 'ready' | 'installing'; version: string }
  | { state: 'downloading'; version: string; percent: number }
  | { state: 'error'; error: 'network' | 'failed' }

export interface OnboardingState {
  locale: Locale
  platform: PlatformId
  hotkeyLabel: string
  /** Én tekst pr. tast. */
  hotkeyKeys: string[]
  hotkeyRegistered: boolean
}

export interface SettingsSnapshot {
  /** Det sprog, der faktisk vises, når auto er slået op. */
  locale: Locale
  settings: Settings
  hotkey: HotkeyStatus
  hotkeyLabel: string
  license: LicenseView
  platform: PlatformId
  nativeBlur: NativeBlurSupport
  osFocus: OsFocusStatus
  loginItem: LoginItemStatus
  profiles: ProfileView[]
  /** Skjolde på de tilsluttede skærme. */
  shieldCount: number
  update: UpdateStatus
  version: string
}

export type CreateShieldResult = 'ok' | 'limit' | 'invalid'
