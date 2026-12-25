import { useState, type FormEvent } from 'react'
import { textsFor } from '@shared/i18n'
import type { LicenseActionResult, LicenseError } from '@shared/types'
import { Button, inputClass, Message, Section } from './controls'
import type { SettingsProps } from './settings-view'

export function LicenseSection({ snapshot, api }: SettingsProps) {
  const text = textsFor(snapshot.locale).settings.license
  const { license } = snapshot
  const [key, setKey] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<LicenseError | null>(null)

  const run = async (action: () => Promise<LicenseActionResult>) => {
    setPending(true)
    setError(null)
    try {
      const result = await action()
      if (result.ok) setKey('')
      else setError(result.error)
    } finally {
      setPending(false)
    }
  }

  const activate = (event: FormEvent) => {
    event.preventDefault()
    void run(() => api.activateLicense(key))
  }

  return (
    <Section title={text.title}>
      <p>{license.plan === 'pro' ? text.pro : text.free}</p>
      {license.devOverride && <Message tone="warning">{text.devOverride}</Message>}
      {license.problem && <Message tone="warning">{text.problems[license.problem]}</Message>}

      {license.maskedKey ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span>{text.activeKey(license.maskedKey)}</span>
          <Button disabled={pending} onClick={() => void run(() => api.deactivateLicense())}>
            {pending ? text.deactivating : text.deactivate}
          </Button>
        </div>
      ) : (
        <form onSubmit={activate}>
          <label htmlFor="license-key" className="font-medium">
            {text.keyLabel}
          </label>
          <div className="mt-1 flex gap-2">
            <input
              id="license-key"
              type="text"
              autoComplete="off"
              spellCheck={false}
              disabled={!license.configured || pending}
              value={key}
              onChange={(event) => setKey(event.target.value)}
              className={inputClass}
            />
            <Button primary type="submit" disabled={!license.configured || pending}>
              {pending ? text.activating : text.activate}
            </Button>
          </div>
          {!license.configured && <p className="mt-2 text-muted">{text.notConfigured}</p>}
        </form>
      )}
      {error && <Message tone="error">{text.errors[error]}</Message>}
    </Section>
  )
}
