import { textsFor } from '@shared/i18n'
import type { SettingsSnapshot } from '@shared/types'
import type { ScreenShieldApi } from '../../preload/api'
import { AppearanceSection } from './appearance-section'
import { Button } from './controls'
import { DiagnosticsSection } from './diagnostics-section'
import { HotkeySection } from './hotkey-section'
import { LanguageSection } from './language-section'
import { LicenseSection } from './license-section'
import { ProfilesSection } from './profiles-section'
import { SilentSection } from './silent-section'
import { StartupSection } from './startup-section'
import { UpdatesSection } from './updates-section'

export interface SettingsProps {
  snapshot: SettingsSnapshot
  api: ScreenShieldApi['settings']
}

export function SettingsView(props: SettingsProps) {
  const text = textsFor(props.snapshot.locale).settings
  return (
    <main className="mx-auto max-w-xl px-6 pt-6 pb-8">
      <div className="flex items-center justify-between gap-4 pb-5">
        <h1 className="text-xl font-semibold">{text.heading}</h1>
        <Button onClick={() => void props.api.openOnboarding()}>{text.showGuide}</Button>
      </div>
      <LanguageSection {...props} />
      <HotkeySection {...props} />
      <AppearanceSection {...props} />
      <ProfilesSection {...props} />
      <SilentSection {...props} />
      <StartupSection {...props} />
      <UpdatesSection {...props} />
      <LicenseSection {...props} />
      <DiagnosticsSection {...props} />
      <p className="text-muted">{text.version(props.snapshot.version)}</p>
    </main>
  )
}
