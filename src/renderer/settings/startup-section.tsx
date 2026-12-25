import { useState } from 'react'
import { textsFor } from '@shared/i18n'
import { Message, Section, Toggle } from './controls'
import type { SettingsProps } from './settings-view'

export function StartupSection({ snapshot, api }: SettingsProps) {
  const text = textsFor(snapshot.locale).settings.startup
  const { loginItem } = snapshot
  const [failed, setFailed] = useState(false)

  const change = async (enabled: boolean) => {
    setFailed(false)
    const status = await api.setLoginItem(enabled)
    // Venter systemet på en godkendelse, står det i sin egen besked.
    setFailed(enabled ? status === 'off' : status !== 'off')
  }

  return (
    <Section title={text.title}>
      <div>
        <Toggle
          label={text.toggle}
          checked={loginItem === 'on' || loginItem === 'needs-approval'}
          disabled={loginItem === 'unsupported'}
          onChange={(enabled) => void change(enabled)}
        />
        <p className="mt-1 pr-14 text-muted">
          {loginItem === 'unsupported' ? text.unsupported : text.description}
        </p>
      </div>
      {loginItem === 'needs-approval' && <Message tone="warning">{text.needsApproval}</Message>}
      {failed && <Message tone="error">{text.failed}</Message>}
    </Section>
  )
}
