import { useEffect, useState } from 'react'
import { acceleratorFromKey, defaultHotkey } from '@shared/accelerator'
import { textsFor } from '@shared/i18n'
import type { HotkeyChangeResult } from '@shared/types'
import { Button, Message, Section } from './controls'
import type { SettingsProps } from './settings-view'

export function HotkeySection({ snapshot, api }: SettingsProps) {
  const text = textsFor(snapshot.locale).settings.hotkey
  const { platform, hotkey, hotkeyLabel } = snapshot
  const [recording, setRecording] = useState(false)
  const [result, setResult] = useState<HotkeyChangeResult | null>(null)

  useEffect(() => {
    if (!recording) return
    const save = async (accelerator: string) => {
      setRecording(false)
      setResult(await api.setHotkey(accelerator))
    }
    const cancel = () => {
      setRecording(false)
      void api.captureHotkey(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      event.preventDefault()
      event.stopPropagation()
      if (event.repeat) return
      if (event.key === 'Escape') return cancel()
      const accelerator = acceleratorFromKey(event, platform)
      if (accelerator) void save(accelerator)
    }
    window.addEventListener('keydown', onKeyDown, true)
    window.addEventListener('blur', cancel)
    return () => {
      window.removeEventListener('keydown', onKeyDown, true)
      window.removeEventListener('blur', cancel)
    }
  }, [recording, platform, api])

  const start = async () => {
    setResult(null)
    await api.captureHotkey(true)
    setRecording(true)
  }

  const stop = () => {
    setRecording(false)
    void api.captureHotkey(false)
  }

  const reset = async () => {
    setRecording(false)
    setResult(await api.setHotkey(defaultHotkey(platform)))
  }

  return (
    <Section title={text.title}>
      <p className="text-muted">{text.description}</p>
      <div className="flex flex-wrap items-center gap-2">
        <kbd
          aria-live="polite"
          className={`mr-auto min-w-32 rounded-md border bg-surface px-3 py-1.5 text-center font-sans text-base font-semibold ${recording ? 'border-accent' : 'border-line'}`}
        >
          {recording ? text.recording : hotkeyLabel}
        </kbd>
        {recording ? (
          <Button onClick={stop}>{text.cancel}</Button>
        ) : (
          <Button primary onClick={() => void start()}>
            {text.change}
          </Button>
        )}
        <Button
          disabled={hotkey.accelerator === defaultHotkey(platform)}
          onClick={() => void reset()}
        >
          {text.reset}
        </Button>
      </div>
      {recording && <p className="text-muted">{text.recordingHelp}</p>}
      {!recording && result === 'ok' && <Message tone="info">{text.saved}</Message>}
      {!recording && (result === 'invalid' || result === 'conflict') && (
        <Message tone="error">{text[result]}</Message>
      )}
      {!recording && !hotkey.registered && <Message tone="warning">{text.notRegistered}</Message>}
    </Section>
  )
}
