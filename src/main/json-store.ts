import {
  closeSync,
  existsSync,
  fsyncSync,
  mkdirSync,
  openSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync
} from 'node:fs'
import { basename, dirname } from 'node:path'
import { log } from './diagnostics/logger'

const SAVE_DELAY_MS = 300
const ATTEMPTS = 4
const RETRY_MS = 25

/** Antivirus, backup og synkronisering kan låse en fil et øjeblik, især på Windows. */
function withRetry<R>(action: () => R): R {
  for (let attempt = 1; ; attempt++) {
    try {
      return action()
    } catch (error) {
      const { code } = error as NodeJS.ErrnoException
      const locked = code === 'EBUSY' || code === 'EPERM' || code === 'EACCES'
      if (!locked || attempt === ATTEMPTS) throw error
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, RETRY_MS)
    }
  }
}

/**
 * Lille JSON-fil med atomisk skrivning. Indholdet skrives til en midlertidig fil, som omdøbes.
 * En ødelagt fil gemmes som .corrupt, og appen starter med standardværdier.
 */
export class JsonStore<T> {
  private pending: { value: T; timer: NodeJS.Timeout } | null = null

  constructor(
    private readonly file: string,
    private readonly parse: (raw: unknown) => T
  ) {}

  load(): T {
    if (!existsSync(this.file)) return this.parse(undefined)
    let text: string
    try {
      text = withRetry(() => readFileSync(this.file, 'utf8'))
    } catch (error) {
      // Filen kan sagtens være i orden, så den bliver liggende.
      log.error(`Kunne ikke læse ${basename(this.file)}`, error)
      return this.parse(undefined)
    }
    try {
      const raw: unknown = JSON.parse(text)
      // null er en gyldig tom værdi. Alt andet end et objekt er ikke skrevet af appen.
      if (typeof raw !== 'object' || Array.isArray(raw)) throw new SyntaxError('Ikke et JSON-objekt')
      return this.parse(raw)
    } catch (error) {
      log.error(`${basename(this.file)} er ødelagt og gemmes som .corrupt`, error)
      try {
        withRetry(() => renameSync(this.file, `${this.file}.corrupt`))
      } catch {
        // Filen overskrives ved næste gem.
      }
      return this.parse(undefined)
    }
  }

  /** false: filen blev ikke skrevet, og den gamle er uændret. */
  save(value: T): boolean {
    this.cancelPending()
    const temp = `${this.file}.tmp`
    try {
      mkdirSync(dirname(this.file), { recursive: true })
      const handle = openSync(temp, 'w', 0o600)
      try {
        writeFileSync(handle, `${JSON.stringify(value, null, 2)}\n`, 'utf8')
        // Uden fsync kan filen være tom efter et strømsvigt, selv om den er omdøbt.
        fsyncSync(handle)
      } finally {
        closeSync(handle)
      }
      withRetry(() => renameSync(temp, this.file))
      return true
    } catch (error) {
      // En fuld disk eller låst fil må ikke vælte appen midt i et møde.
      log.error(`Kunne ikke gemme ${basename(this.file)}`, error)
      try {
        rmSync(temp, { force: true })
      } catch {
        // Overskrives ved næste gem.
      }
      return false
    }
  }

  /** Samler hurtige ændringer, fx når en skyder trækkes. Kald flush før afslutning. */
  saveSoon(value: T): void {
    this.cancelPending()
    this.pending = { value, timer: setTimeout(() => this.flush(), SAVE_DELAY_MS) }
  }

  flush(): void {
    if (this.pending) this.save(this.pending.value)
  }

  private cancelPending(): void {
    if (this.pending) clearTimeout(this.pending.timer)
    this.pending = null
  }
}
