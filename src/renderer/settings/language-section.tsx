import { LANGUAGE_PREFERENCES, textsFor } from '@shared/i18n'
import type { LanguagePreference } from '@shared/types'
import { inputClass, Section } from './controls'
import type { SettingsProps } from './settings-view'

export function LanguageSection({ snapshot, api }: SettingsProps) {
  const text = textsFor(snapshot.locale).settings.language
  return (
    <Section title={text.title}>
      <label className="block font-medium">
        {text.label}
        <select
          value={snapshot.settings.language}
          onChange={(event) => void api.setLanguage(event.target.value as LanguagePreference)}
          className={`mt-1 font-normal ${inputClass}`}
        >
          {LANGUAGE_PREFERENCES.map((preference) => (
            <option
              key={preference}
              value={preference}
              lang={preference === 'auto' ? undefined : preference}
            >
              {text.options[preference]}
            </option>
          ))}
        </select>
      </label>
    </Section>
  )
}
