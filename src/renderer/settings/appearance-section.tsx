import { useState } from 'react'
import { MAX_LABEL_LENGTH } from '@shared/constants'
import { textsFor } from '@shared/i18n'
import { appearanceForPlan, PLAN_RULES, SHIELD_STYLES } from '@shared/plans'
import { ShieldSurface } from '../components/shield-surface'
import { inputClass, Message, Section, Toggle } from './controls'
import type { SettingsProps } from './settings-view'

export function AppearanceSection({ snapshot, api }: SettingsProps) {
  const t = textsFor(snapshot.locale)
  const text = t.settings.appearance
  const { nativeBlur, license } = snapshot
  const rules = PLAN_RULES[license.plan]
  const appearance = appearanceForPlan(snapshot.settings.appearance, license.plan)
  // Lokal kopi, så markøren ikke hopper, mens main gemmer hvert tastetryk.
  const [customLabel, setCustomLabel] = useState(snapshot.settings.appearance.customLabel)

  const native = appearance.style === 'native'
  const nativeActive = native && nativeBlur.supported
  const label = appearance.showLabel
    ? (rules.customLabel && customLabel.trim()) || t.shield.defaultLabel
    : null

  return (
    <Section title={text.title}>
      <Message tone="warning">{text.shareWarning}</Message>

      <fieldset>
        <legend className="mb-2 font-medium">{text.styleLegend}</legend>
        <div className="space-y-2">
          {SHIELD_STYLES.map((style) => (
            <label
              key={style}
              className="flex cursor-pointer items-start gap-3 has-disabled:cursor-not-allowed has-disabled:opacity-60"
            >
              <input
                type="radio"
                name="style"
                className="mt-1 accent-accent"
                disabled={!rules.styles.includes(style)}
                checked={appearance.style === style}
                onChange={() => void api.setAppearance({ style })}
              />
              <span>
                <span className="block font-medium">{text.styles[style].name}</span>
                <span className="text-muted">{text.styles[style].description}</span>
              </span>
            </label>
          ))}
        </div>
        {rules.styles.length < SHIELD_STYLES.length && (
          <p className="mt-2 text-muted">{text.stylesPro}</p>
        )}
      </fieldset>

      {native && nativeBlur.supported && <Message tone="warning">{text.nativeWarning}</Message>}
      {native && !nativeBlur.supported && (
        <Message tone="warning">{text.nativeUnsupported[nativeBlur.reason]}</Message>
      )}

      {!nativeActive && (
        <figure>
          <div className="relative h-24">
            <ShieldSurface
              look={{
                style: native ? 'solid' : appearance.style,
                tintColor: appearance.tintColor,
                tintStrength: appearance.tintStrength,
                label
              }}
            />
          </div>
          <figcaption className="mt-1 text-muted">{text.preview}</figcaption>
        </figure>
      )}

      <div className="flex items-end gap-6">
        <label className="font-medium">
          {text.tintColor}
          <input
            type="color"
            disabled={nativeActive}
            value={appearance.tintColor}
            onChange={(event) => void api.setAppearance({ tintColor: event.target.value })}
            className="mt-1 block h-8 w-14 cursor-pointer rounded border border-line bg-surface p-0.5 disabled:opacity-50"
          />
        </label>
        <label className="flex-1 font-medium">
          {text.tintStrength}
          <span className="float-right text-muted tabular-nums">{text.tintValue(appearance.tintStrength)}</span>
          <input
            type="range"
            min={0}
            max={100}
            disabled={nativeActive}
            value={appearance.tintStrength}
            onChange={(event) =>
              void api.setAppearance({ tintStrength: Number(event.target.value) })
            }
            className="mt-1 block h-8 w-full cursor-pointer accent-accent disabled:opacity-50"
          />
        </label>
      </div>
      {nativeActive && <p className="text-muted">{text.tintNative}</p>}

      <Toggle
        label={text.showLabel}
        checked={appearance.showLabel}
        onChange={(showLabel) => void api.setAppearance({ showLabel })}
      />
      <label className="block font-medium">
        {text.customLabel}
        <input
          type="text"
          maxLength={MAX_LABEL_LENGTH}
          disabled={!rules.customLabel || !appearance.showLabel}
          placeholder={t.shield.defaultLabel}
          value={customLabel}
          onChange={(event) => {
            setCustomLabel(event.target.value)
            void api.setAppearance({ customLabel: event.target.value })
          }}
          className={`mt-1 font-normal ${inputClass}`}
        />
      </label>
      {!rules.customLabel && <p className="text-muted">{text.customLabelPro}</p>}
    </Section>
  )
}
