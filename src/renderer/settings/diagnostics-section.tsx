import { useState } from 'react'
import { textsFor } from '@shared/i18n'
import { Button, Message, Section } from './controls'
import type { SettingsProps } from './settings-view'

type Result = 'copied' | 'copyFailed' | 'openFailed'

export function DiagnosticsSection({ snapshot, api }: SettingsProps) {
  const text = textsFor(snapshot.locale).settings.diagnostics
  const [result, setResult] = useState<Result | null>(null)

  const run = async (action: () => Promise<boolean>, success: Result | null, failure: Result) => {
    setResult(null)
    const ok = await action().catch(() => false)
    setResult(ok ? success : failure)
  }

  return (
    <Section title={text.title}>
      <p className="text-muted">{text.description}</p>
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => void run(api.copyDiagnostics, 'copied', 'copyFailed')}>{text.copy}</Button>
        <Button onClick={() => void run(api.openLogs, null, 'openFailed')}>{text.openLogs}</Button>
      </div>
      {result && <Message tone={result === 'copied' ? 'info' : 'error'}>{text[result]}</Message>}
    </Section>
  )
}
