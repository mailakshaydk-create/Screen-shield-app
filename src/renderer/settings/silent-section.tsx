import { useState } from 'react'
import { FOCUS_SHORTCUTS } from '@shared/constants'
import { textsFor } from '@shared/i18n'
import { Button, Message, Section, Toggle } from './controls'
import type { SettingsProps } from './settings-view'

export function SilentSection({ snapshot, api }: SettingsProps) {
  const text = textsFor(snapshot.locale).settings.silent
  const { osFocus, platform } = snapshot
  const [failed, setFailed] = useState(false)

  const change = async (enabled: boolean) => {
    setFailed(false)
    setFailed((await api.setSilentMode(enabled)) === 'failed')
  }

  return (
    <Section title={text.title}>
      <div>
        <Toggle
          label={text.toggle}
          checked={snapshot.settings.silentMode}
          onChange={(enabled) => void change(enabled)}
        />
        <p className="mt-1 pr-14 text-muted">{text.description}</p>
      </div>
      {failed && <Message tone="error">{text.osFailed}</Message>}
      <div className="space-y-2">
        <h3 className="font-medium">{text.osTitle}</h3>
        <p>{text.osStatus[osFocus]}</p>
        {osFocus === 'needs-setup' && (
          <p className="text-muted">{text.setupMac(FOCUS_SHORTCUTS.on, FOCUS_SHORTCUTS.off)}</p>
        )}
        {platform !== 'other' && (
          <Button onClick={() => void api.openOsFocus()}>{text.openOs}</Button>
        )}
      </div>
    </Section>
  )
}
