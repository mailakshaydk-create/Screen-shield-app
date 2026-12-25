import { textsFor } from '@shared/i18n'
import type { SettingsSnapshot } from '@shared/types'
import type { ScreenShieldApi } from '../../preload/api'
import { AppearanceSection } from './appearance-section'
import { DiagnosticsSection } from './diagnostics-section'
import { HotkeySection } from './hotkey-section'
import { LanguageSection } from './language-section'
import { LicenseSection } from './license-section'
import { ProfilesSection } from './profiles-section'
import { SilentSection } from './silent-section'
import { StartupSection } from './startup-section'

export interface SettingsProps {
  snapshot: SettingsSnapshot
  api: ScreenShieldApi['settings']
}

export function SettingsView(props: SettingsProps) {
  const text = textsFor(props.snapshot.locale).settings
  return (
    <main className="mx-auto max-w-xl px-6 pt-6 pb-8">
      <h1 className="pb-5 text-xl font-semibold">{text.heading}</h1>
      <LanguageSection {...props} />
      <HotkeySection {...props} />
      <AppearanceSection {...props} />
      <ProfilesSection {...props} />
      <SilentSection {...props} />
      <StartupSection {...props} />
      <LicenseSection {...props} />
      <DiagnosticsSection {...props} />
      <p className="text-muted">{text.version(props.snapshot.version)}</p>
    </main>
  )
}
