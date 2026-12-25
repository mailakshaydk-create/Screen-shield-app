import { randomUUID } from 'node:crypto'
import { MIN_SHIELD_SIZE } from '@shared/constants'
import { clampRect } from '@shared/geometry'
import { PLAN_RULES } from '@shared/plans'
import type { CreateShieldResult, Plan, Rect, Shield, Size } from '@shared/types'

interface DisplayShields {
  bounds: Size
  /** Som brugeren placerede dem. De tilpasses først skærmen, når de læses. */
  placed: Shield[]
}

/**
 * Skjolde pr. skærm, i DIP relativt til skærmens øverste venstre hjørne.
 * Skjolde på en frakoblet skærm beholdes, så de er der igen, når skærmen kommer tilbage.
 */
export class ShieldStore {
  private readonly byDisplay = new Map<number, DisplayShields>()

  /** Altid inden for skærmen. Får skærmen sin gamle størrelse igen, gør skjoldene det også. */
  list(displayId: number): Shield[] {
    const entry = this.byDisplay.get(displayId)
    if (!entry) return []
    return entry.placed.map((s) => ({ id: s.id, ...clampRect(s, entry.bounds, MIN_SHIELD_SIZE) }))
  }

  count(displayIds: readonly number[]): number {
    return displayIds.reduce((sum, id) => sum + (this.byDisplay.get(id)?.placed.length ?? 0), 0)
  }

  /** Et planskifte fjerner aldrig skjolde: det kunne afsløre indhold midt i en deling. */
  canAdd(plan: Plan, displayIds: readonly number[]): boolean {
    return this.count(displayIds) < PLAN_RULES[plan].maxShields
  }

  create(
    displayId: number,
    rect: Rect,
    bounds: Size,
    plan: Plan,
    connected: readonly number[]
  ): CreateShieldResult {
    if (!this.canAdd(plan, connected)) return 'limit'
    if (rect.width <= 0 || rect.height <= 0) return 'invalid'
    this.dropDisconnected(plan, connected)
    const shield = { id: randomUUID(), ...clampRect(rect, bounds, MIN_SHIELD_SIZE) }
    this.byDisplay.set(displayId, { bounds, placed: [...this.placed(displayId), shield] })
    return 'ok'
  }

  update(displayId: number, id: string, rect: Rect, bounds: Size): boolean {
    const placed = this.placed(displayId)
    if (!placed.some((s) => s.id === id)) return false
    this.byDisplay.set(displayId, {
      bounds,
      placed: placed.map((s) => (s.id === id ? { id, ...clampRect(rect, bounds, MIN_SHIELD_SIZE) } : s))
    })
    return true
  }

  remove(displayId: number, id: string): void {
    const entry = this.byDisplay.get(displayId)
    if (entry) entry.placed = entry.placed.filter((s) => s.id !== id)
  }

  /** Erstatter alle skjolde på én gang, også dem på frakoblede skærme. */
  replace(displays: readonly { displayId: number; bounds: Size; shields: readonly Rect[] }[]): void {
    this.byDisplay.clear()
    for (const { displayId, bounds, shields } of displays) {
      const placed = shields.map((rect) => ({ ...rect, id: randomUUID() }))
      this.byDisplay.set(displayId, { bounds, placed })
    }
  }

  clear(): void {
    this.byDisplay.clear()
  }

  /** Kaldes, når en skærm er tilsluttet, roteret eller har skiftet opløsning eller skalering. */
  fitTo(displayId: number, { width, height }: Size): void {
    const entry = this.byDisplay.get(displayId)
    if (entry) entry.bounds = { width, height }
  }

  private placed(displayId: number): Shield[] {
    return this.byDisplay.get(displayId)?.placed ?? []
  }

  /**
   * Et skjold på en frakoblet skærm spærrer ikke for et nyt. Men så viger det for det nye,
   * ellers ville planens grænse være overskredet, når skærmen kommer tilbage.
   */
  private dropDisconnected(plan: Plan, connected: readonly number[]): void {
    if (this.count([...this.byDisplay.keys()]) < PLAN_RULES[plan].maxShields) return
    for (const id of this.byDisplay.keys()) if (!connected.includes(id)) this.byDisplay.delete(id)
  }
}
