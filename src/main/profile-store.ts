import { randomUUID } from 'node:crypto'
import { MAX_PROFILE_NAME_LENGTH, MAX_PROFILES } from '@shared/constants'
import { defaultSettings, mergeAppearance } from '@shared/settings'
import type { Appearance, ProfileResult, ProfileView, Rect, Size } from '@shared/types'
import { isShieldId, isShieldRect } from './ipc/validate'
import type { JsonStore } from './json-store'

/** Skjoldene på én skærm, relativt til skærmens øverste venstre hjørne. */
export interface ProfileDisplay extends Size {
  id: number
  shields: Rect[]
}

export interface Profile {
  id: string
  name: string
  appearance: Appearance
  displays: ProfileDisplay[]
}

export interface ProfileFile {
  profiles: Profile[]
}

type JsonFile = Pick<JsonStore<ProfileFile>, 'load' | 'save'>

const asObject = (value: unknown): Record<string, unknown> =>
  typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : {}
const asList = (value: unknown): unknown[] => (Array.isArray(value) ? value : [])

const pickRect = ({ x, y, width, height }: Rect): Rect => ({ x, y, width, height })

/** null: navnet er tomt eller for langt. */
export function cleanProfileName(raw: string): string | null {
  // Linjeskift og styretegn ville ødelægge menuen.
  const name = raw.replace(/[\p{Cc}\p{Zl}\p{Zp}\s]+/gu, ' ').trim()
  return name !== '' && name.length <= MAX_PROFILE_NAME_LENGTH ? name : null
}

function parseDisplay(input: unknown): ProfileDisplay[] {
  const { id, width, height, shields } = asObject(input)
  const bounds = { x: 0, y: 0, width, height }
  if (typeof id !== 'number' || !Number.isFinite(id) || !isShieldRect(bounds)) return []
  const rects = asList(shields).filter(isShieldRect).map(pickRect)
  return rects.length > 0 ? [{ id, width: bounds.width, height: bounds.height, shields: rects }] : []
}

/** Gør vilkårligt JSON-indhold til gyldige profiler. En ugyldig profil springes over. */
export function parseProfiles(input: unknown): ProfileFile {
  const seen = new Set<string>()
  const profiles = asList(asObject(input).profiles).flatMap((entry): Profile[] => {
    const raw = asObject(entry)
    const name = typeof raw.name === 'string' ? cleanProfileName(raw.name) : null
    const displays = asList(raw.displays).flatMap(parseDisplay)
    if (!isShieldId(raw.id) || seen.has(raw.id) || !name || displays.length === 0) return []
    seen.add(raw.id)
    const appearance = mergeAppearance(defaultSettings('').appearance, raw.appearance)
    return [{ id: raw.id, name, appearance, displays }]
  })
  return { profiles: profiles.slice(0, MAX_PROFILES) }
}

/** Gemte profiler. Planen kontrolleres i Controller. */
export class ProfileStore {
  private profiles: Profile[]

  constructor(private readonly file: JsonFile) {
    this.profiles = file.load().profiles
  }

  get views(): ProfileView[] {
    return this.profiles.map(({ id, name, displays }) => ({
      id,
      name,
      shieldCount: displays.reduce((sum, display) => sum + display.shields.length, 0)
    }))
  }

  /** Brugerens egne ord, som aldrig må stå i loggen. */
  get secrets(): string[] {
    return this.profiles.flatMap(({ name, appearance }) => [name, appearance.customLabel])
  }

  get(id: string): Profile | undefined {
    return this.profiles.find((profile) => profile.id === id)
  }

  create(rawName: string, appearance: Appearance, displays: ProfileDisplay[]): ProfileResult {
    if (displays.length === 0) return 'no-shields'
    const name = cleanProfileName(rawName)
    if (!name) return 'invalid-name'
    if (this.isTaken(name)) return 'duplicate-name'
    if (this.profiles.length >= MAX_PROFILES) return 'limit'
    const profile = { id: randomUUID(), name, appearance: { ...appearance }, displays }
    return this.commit([...this.profiles, profile])
  }

  rename(id: string, rawName: string): ProfileResult {
    if (!this.get(id)) return 'not-found'
    const name = cleanProfileName(rawName)
    if (!name) return 'invalid-name'
    if (this.isTaken(name, id)) return 'duplicate-name'
    return this.commit(this.profiles.map((p) => (p.id === id ? { ...p, name } : p)))
  }

  remove(id: string): ProfileResult {
    if (!this.get(id)) return 'not-found'
    return this.commit(this.profiles.filter((p) => p.id !== id))
  }

  private isTaken(name: string, exceptId?: string): boolean {
    const wanted = name.toLowerCase()
    return this.profiles.some((p) => p.id !== exceptId && p.name.toLowerCase() === wanted)
  }

  /** Listen ændres kun, hvis filen blev skrevet, så brugeren ikke tror, at noget er gemt. */
  private commit(profiles: Profile[]): ProfileResult {
    if (!this.file.save({ profiles })) return 'failed'
    this.profiles = profiles
    return 'ok'
  }
}

export interface Placement {
  displayId: number
  bounds: Size
  shields: Rect[]
}

/**
 * Fordeler profilens skjolde på de tilsluttede skærme. En skærm kan få nyt ID, når den får et andet
 * stik, så efter ID prøves en ledig skærm med samme størrelse og til sidst hovedskærmen.
 * Et skjold udelades aldrig, for brugeren regner med, at det dækker noget.
 */
export function placeProfile(
  saved: readonly ProfileDisplay[],
  connected: readonly { id: number; bounds: Size }[],
  primaryId: number
): { placements: Placement[]; moved: boolean } {
  const primary = connected.find((d) => d.id === primaryId) ?? connected[0]
  if (!primary) return { placements: [], moved: false }

  const free = new Set(connected.filter((d) => !saved.some((s) => s.id === d.id)))
  const placements = new Map<number, Placement>()
  let moved = false
  for (const { id, width, height, shields } of saved) {
    let target = connected.find((d) => d.id === id)
    if (!target) {
      moved = true
      target = [...free].find((d) => d.bounds.width === width && d.bounds.height === height) ?? primary
      free.delete(target)
    }
    const placement = placements.get(target.id) ?? {
      displayId: target.id,
      bounds: { width: target.bounds.width, height: target.bounds.height },
      shields: []
    }
    placement.shields.push(...shields)
    placements.set(target.id, placement)
  }
  return { placements: [...placements.values()], moved }
}
