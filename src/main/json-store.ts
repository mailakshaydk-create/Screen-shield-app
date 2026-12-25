import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'

/** Lille JSON-fil med atomisk skrivning. En ødelagt fil lægges til side, og appen starter med standardværdier. */
export class JsonStore<T> {
  constructor(
    private readonly file: string,
    private readonly parse: (raw: unknown) => T
  ) {}

  load(): T {
    if (!existsSync(this.file)) return this.parse(undefined)
    try {
      return this.parse(JSON.parse(readFileSync(this.file, 'utf8')))
    } catch (error) {
      console.error(`Kunne ikke læse ${this.file}`, error)
      try {
        renameSync(this.file, `${this.file}.corrupt`)
      } catch {
        // Filen overskrives ved næste gem.
      }
      return this.parse(undefined)
    }
  }

  save(value: T): void {
    const json = `${JSON.stringify(value, null, 2)}\n`
    try {
      mkdirSync(dirname(this.file), { recursive: true })
      const temp = `${this.file}.tmp`
      writeFileSync(temp, json, { encoding: 'utf8', mode: 0o600 })
      renameSync(temp, this.file)
    } catch (error) {
      // En fuld disk eller låst fil må ikke vælte appen midt i et møde.
      console.error(`Kunne ikke gemme ${this.file}`, error)
    }
  }
}
