import { useState } from 'react'
import { textsFor, type Texts } from '@shared/i18n'
import type { UpdateStatus } from '@shared/types'
import { Button, Message, Section, Toggle } from './controls'
import type { SettingsProps } from './settings-view'

function statusText(text: Texts['settings']['updates'], status: UpdateStatus): string | null {
  switch (status.state) {
    case 'idle':
    case 'checking':
      return null
    case 'unsupported':
      return text.unsupported
    case 'not-configured':
      return text.notConfigured
    case 'up-to-date':
      return text.upToDate
    case 'available':
      return text.available(status.version)
    case 'downloading':
      return text.downloading(status.version, status.percent)
    case 'ready':
      return text.ready(status.version)
    case 'installing':
      return text.installing(status.version)
    case 'error':
      return text.errors[status.error]
  }
}

export function UpdatesSection({ snapshot, api }: SettingsProps) {
  const text = textsFor(snapshot.locale).settings.updates
  const { update, settings } = snapshot
  const [confirming, setConfirming] = useState(false)
  const { state } = update
  const disabled = state === 'unsupported' || state === 'not-configured'
  const status = statusText(text, update)

  return (
    <Section title={text.title}>
      <div>
        <Toggle
          label={text.auto}
          checked={settings.autoCheckUpdates}
          disabled={disabled}
          onChange={(enabled) => void api.setAutoCheckUpdates(enabled)}
        />
        <p className="mt-1 pr-14 text-muted">{text.autoDescription}</p>
      </div>
      {status &&
        (disabled ? (
          <p className="text-muted">{status}</p>
        ) : (
          <Message tone={state === 'error' ? 'error' : 'info'}>{status}</Message>
        ))}
      {state === 'ready' && confirming && <Message tone="warning">{text.restartWarning}</Message>}
      <div className="flex flex-wrap gap-2">
        {state === 'available' && (
          <Button primary onClick={() => void api.downloadUpdate()}>
            {text.download}
          </Button>
        )}
        {state === 'ready' && !confirming && (
          <Button primary onClick={() => setConfirming(true)}>
            {text.install}
          </Button>
        )}
        {state === 'ready' && confirming && (
          <>
            <Button autoFocus onClick={() => setConfirming(false)}>
              {text.later}
            </Button>
            <Button
              primary
              onClick={() => {
                setConfirming(false)
                void api.installUpdate()
              }}
            >
              {text.confirmInstall}
            </Button>
          </>
        )}
        {!['downloading', 'ready', 'installing'].includes(state) && (
          <Button disabled={disabled || state === 'checking'} onClick={() => void api.checkForUpdates()}>
            {state === 'checking' ? text.checking : text.check}
          </Button>
        )}
      </div>
    </Section>
  )
}
