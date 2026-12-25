import { useState, type FormEvent } from 'react'
import { MAX_PROFILE_NAME_LENGTH } from '@shared/constants'
import { textsFor } from '@shared/i18n'
import { PLAN_RULES } from '@shared/plans'
import type { ProfileResult } from '@shared/types'
import { Button, inputClass, Message, Section } from './controls'
import type { SettingsProps } from './settings-view'

type Feedback = 'saved' | 'activated' | Exclude<ProfileResult, 'ok'>
/** Den profil, der er ved at blive omdøbt eller slettet. */
type Pending = { id: string; action: 'rename' | 'delete' }

const isError = (feedback: Feedback): boolean =>
  !['saved', 'activated', 'moved'].includes(feedback)

export function ProfilesSection({ snapshot, api }: SettingsProps) {
  const text = textsFor(snapshot.locale).settings.profiles
  const { profiles, shieldCount } = snapshot
  const [name, setName] = useState('')
  const [newName, setNewName] = useState('')
  const [pending, setPending] = useState<Pending | null>(null)
  const [feedback, setFeedback] = useState<Feedback | null>(null)

  if (!PLAN_RULES[snapshot.license.plan].profiles) {
    return (
      <Section title={text.title}>
        <p className="text-muted">{text.description}</p>
        <Message tone="info">{text.proRequired}</Message>
        {profiles.length > 0 && <p className="text-muted">{text.kept(profiles.length)}</p>}
      </Section>
    )
  }

  const run = async (action: () => Promise<ProfileResult>, success: Feedback | null) => {
    setFeedback(null)
    const result = await action().catch((): ProfileResult => 'failed')
    setFeedback(result === 'ok' ? success : result)
    return result === 'ok'
  }

  const save = async (event: FormEvent) => {
    event.preventDefault()
    if (await run(() => api.saveProfile(name), 'saved')) setName('')
  }
  const rename = async (event: FormEvent, id: string) => {
    event.preventDefault()
    if (await run(() => api.renameProfile(id, newName), null)) setPending(null)
  }
  const remove = async (id: string) => {
    await run(() => api.deleteProfile(id), null)
    setPending(null)
  }
  const ask = (next: Pending, currentName: string) => {
    setFeedback(null)
    setNewName(currentName)
    setPending(next)
  }

  return (
    <Section title={text.title}>
      <p className="text-muted">{text.description}</p>
      <form onSubmit={(event) => void save(event)}>
        <label htmlFor="profile-name" className="font-medium">
          {text.nameLabel}
        </label>
        <div className="mt-1 flex gap-2">
          <input
            id="profile-name"
            type="text"
            autoComplete="off"
            maxLength={MAX_PROFILE_NAME_LENGTH}
            placeholder={text.namePlaceholder}
            disabled={shieldCount === 0}
            value={name}
            onChange={(event) => setName(event.target.value)}
            className={inputClass}
          />
          <Button primary type="submit" disabled={shieldCount === 0 || name.trim() === ''}>
            {text.save}
          </Button>
        </div>
        <p className="mt-2 text-muted">
          {shieldCount === 0 ? text.results['no-shields'] : text.willSave(shieldCount)}
        </p>
      </form>

      {profiles.length === 0 ? (
        <p className="text-muted">{text.empty}</p>
      ) : (
        <ul className="divide-y divide-line rounded-md border border-line bg-surface">
          {profiles.map((profile) => {
            const action = pending?.id === profile.id ? pending.action : null
            if (action === 'rename') {
              return (
                <li key={profile.id} className="p-3">
                  <form className="flex gap-2" onSubmit={(event) => void rename(event, profile.id)}>
                    <input
                      type="text"
                      autoFocus
                      autoComplete="off"
                      aria-label={text.newName(profile.name)}
                      maxLength={MAX_PROFILE_NAME_LENGTH}
                      value={newName}
                      onChange={(event) => setNewName(event.target.value)}
                      className={inputClass}
                    />
                    <Button primary type="submit" disabled={newName.trim() === ''}>
                      {text.save}
                    </Button>
                    <Button onClick={() => setPending(null)}>{text.cancel}</Button>
                  </form>
                </li>
              )
            }
            return (
              <li key={profile.id} className="flex flex-wrap items-center justify-between gap-2 p-3">
                <div className="min-w-0">
                  <p className="font-medium break-words">{profile.name}</p>
                  <p className="text-muted">
                    {action === 'delete' ? text.confirmDelete : text.shields(profile.shieldCount)}
                  </p>
                </div>
                {action === 'delete' ? (
                  <div className="flex gap-2">
                    <Button autoFocus onClick={() => setPending(null)}>
                      {text.cancel}
                    </Button>
                    <Button onClick={() => void remove(profile.id)}>{text.delete}</Button>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    <Button onClick={() => void run(() => api.activateProfile(profile.id), 'activated')}>
                      {text.activate}
                    </Button>
                    <Button onClick={() => ask({ id: profile.id, action: 'rename' }, profile.name)}>
                      {text.rename}
                    </Button>
                    <Button onClick={() => ask({ id: profile.id, action: 'delete' }, profile.name)}>
                      {text.delete}
                    </Button>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
      {feedback && (
        <Message tone={isError(feedback) ? 'error' : feedback === 'moved' ? 'warning' : 'info'}>
          {text.results[feedback]}
        </Message>
      )}
    </Section>
  )
}
