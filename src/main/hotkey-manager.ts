import { isValidAccelerator } from '@shared/accelerator'
import type { HotkeyChangeResult, HotkeyStatus } from '@shared/types'
import { log } from './diagnostics/logger'

/** Den del af Electrons globalShortcut, vi bruger. Gør klassen testbar uden Electron. */
export interface ShortcutRegistry {
  register(accelerator: string, callback: () => void): boolean
  unregister(accelerator: string): void
}

export class HotkeyManager {
  private registered = false
  private capturing = false

  constructor(
    private readonly registry: ShortcutRegistry,
    private accelerator: string,
    private readonly onPress: () => void
  ) {}

  get status(): HotkeyStatus {
    return { accelerator: this.accelerator, registered: this.registered }
  }

  /** Registrerer den nuværende genvej, hvis den ikke allerede er aktiv. */
  activate(): boolean {
    if (!this.registered && !this.capturing) this.registered = this.tryRegister(this.accelerator)
    return this.registered
  }

  /** Mens brugeren optager en ny genvej, må den gamle ikke fange tastetrykket. */
  setCapturing(active: boolean): void {
    this.capturing = active
    if (active) this.release()
    else this.activate()
  }

  /** Skifter kun, hvis den nye genvej kan registreres. Ellers gælder den gamle fortsat. */
  change(next: string): HotkeyChangeResult {
    this.capturing = false
    if (!isValidAccelerator(next)) {
      this.activate()
      return 'invalid'
    }
    if (next === this.accelerator) return this.activate() ? 'ok' : 'conflict'
    // Den nye registreres først, så en anden app ikke kan nå at tage den gamle imens.
    if (!this.tryRegister(next)) {
      this.activate()
      return 'conflict'
    }
    this.release()
    this.accelerator = next
    this.registered = true
    return 'ok'
  }

  release(): void {
    if (this.registered) this.registry.unregister(this.accelerator)
    this.registered = false
  }

  private tryRegister(accelerator: string): boolean {
    try {
      return this.registry.register(accelerator, this.onPress)
    } catch (error) {
      log.error(`Genvejen ${accelerator} blev afvist`, error)
      return false
    }
  }
}
