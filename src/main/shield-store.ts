import { randomUUID } from 'node:crypto'
import { MIN_SHIELD_SIZE } from '@shared/constants'
import { clampRect } from '@shared/geometry'
import { PLAN_RULES } from '@shared/plans'
import type { CreateShieldResult, Plan, Rect, Shield, Size } from '@shared/types'

/**
 * Skjolde pr. skærm, i DIP relativt til skærmens øverste venstre hjørne.
 * Skjolde på en frakoblet skærm beholdes, så de er der igen, når skærmen kommer tilbage.
 */
export class ShieldStore {
  private readonly byDisplay = new Map<number, Shield[]>()

  list(displayId: number): Shield[] {
    return this.byDisplay.get(displayId) ?? []
  }

  count(displayIds: readonly number[]): number {
    return displayIds.reduce((sum, id) => sum + this.list(id).length, 0)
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
    const shield = { id: randomUUID(), ...clampRect(rect, bounds, MIN_SHIELD_SIZE) }
    this.byDisplay.set(displayId, [...this.list(displayId), shield])
    return 'ok'
  }

  update(displayId: number, id: string, rect: Rect, bounds: Size): boolean {
    const shields = this.list(displayId)
    if (!shields.some((s) => s.id === id)) return false
    this.byDisplay.set(
      displayId,
      shields.map((s) => (s.id === id ? { id, ...clampRect(rect, bounds, MIN_SHIELD_SIZE) } : s))
    )
    return true
  }

  remove(displayId: number, id: string): void {
    this.byDisplay.set(
      displayId,
      this.list(displayId).filter((s) => s.id !== id)
    )
  }

  clear(): void {
    this.byDisplay.clear()
  }

  /** Kaldes, når en skærm skifter opløsning eller skalering. */
  fitTo(displayId: number, bounds: Size): void {
    this.byDisplay.set(
      displayId,
      this.list(displayId).map((s) => ({ id: s.id, ...clampRect(s, bounds, MIN_SHIELD_SIZE) }))
    )
  }
}
