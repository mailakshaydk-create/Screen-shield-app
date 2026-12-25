import { appendFileSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { formatDetails, sanitize } from './sanitize'

export type LogLevel = 'info' | 'warn' | 'error'

export const LOG_FILE = 'screenshield.log'
export const BACKUP_FILE = 'screenshield.old.log'
const MAX_BYTES = 1024 * 1024
/** En fejl, der gentages i en løkke, må ikke skubbe alt andet ud af loggen. */
const MAX_PER_MINUTE = 200
const MINUTE = 60_000

interface Options {
  directory: string
  maxBytes?: number
  /** Viser også linjerne i terminalen under udvikling. */
  echo?: boolean
}

/**
 * Lokal logfil med én backup. Der skrives synkront, så den sidste linje før et nedbrud er med.
 * Loggen må aldrig selv vælte appen, så alle fejl herinde ignoreres.
 */
export class Logger {
  private options: Required<Options> | null = null
  private secrets: () => readonly string[] = () => []
  private size = 0
  private windowStart = 0
  private written = 0

  /** Før kaldet, og i den ekstra proces ved dobbelt opstart, skrives der ingenting. */
  open(options: Options): void {
    this.options = { maxBytes: MAX_BYTES, echo: false, ...options }
    this.written = 0
    try {
      mkdirSync(options.directory, { recursive: true, mode: 0o700 })
      this.size = statSync(this.path(LOG_FILE), { throwIfNoEntry: false })?.size ?? 0
    } catch {
      this.size = 0
    }
  }

  /** Værdier, der aldrig må stå i loggen, fx den aktuelle licensnøgle og egen skjoldtekst. */
  protect(secrets: () => readonly string[]): void {
    this.secrets = secrets
  }

  get directory(): string | null {
    return this.options?.directory ?? null
  }

  info(message: string, details?: unknown): void {
    this.write('info', message, details)
  }

  warn(message: string, details?: unknown): void {
    this.write('warn', message, details)
  }

  error(message: string, details?: unknown): void {
    this.write('error', message, details)
  }

  /** De seneste linjer, ældste først. Filtreres igen, for filen kan være ændret udefra. */
  recent(count: number): string[] {
    if (!this.options) return []
    const lines = [BACKUP_FILE, LOG_FILE].flatMap((file) => {
      try {
        return readFileSync(this.path(file), 'utf8').split('\n').filter(Boolean)
      } catch {
        return []
      }
    })
    return lines.slice(-count).map((line) => this.clean(line))
  }

  private write(level: LogLevel, message: string, details: unknown): void {
    if (!this.options) return
    try {
      const now = Date.now()
      if (Math.abs(now - this.windowStart) >= MINUTE) {
        this.windowStart = now
        this.written = 0
      }
      this.written++
      if (this.written > MAX_PER_MINUTE + 1) return
      const text =
        this.written > MAX_PER_MINUTE
          ? 'For mange linjer. Resten af minuttet udelades.'
          : details === undefined
            ? message
            : `${message} ${formatDetails(details)}`
      const line = `${new Date(now).toISOString()} ${level.toUpperCase().padEnd(5)} ${this.clean(text)}`
      if (this.options.echo) console[level](line)
      this.append(`${line}\n`)
    } catch {
      // En fuld disk eller låst fil må ikke stoppe appen.
    }
  }

  private clean(text: string): string {
    let secrets: readonly string[] = []
    try {
      secrets = this.secrets()
    } catch {
      // De faste regler gælder stadig.
    }
    return sanitize(text, secrets)
  }

  private append(line: string): void {
    const bytes = Buffer.byteLength(line)
    if (this.size > 0 && this.size + bytes > (this.options?.maxBytes ?? MAX_BYTES)) this.rotate()
    const write = (): void => appendFileSync(this.path(LOG_FILE), line, { encoding: 'utf8', mode: 0o600 })
    try {
      write()
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
      // Brugeren har slettet mappen, mens appen kører.
      mkdirSync(this.options?.directory ?? '', { recursive: true, mode: 0o700 })
      this.size = 0
      write()
    }
    this.size += bytes
  }

  private rotate(): void {
    try {
      renameSync(this.path(LOG_FILE), this.path(BACKUP_FILE))
    } catch {
      // Er en af filerne åben i et andet program på Windows, begyndes der forfra, så grænsen holder.
      writeFileSync(this.path(LOG_FILE), '')
    }
    this.size = 0
  }

  private path(file: string): string {
    return join(this.options?.directory ?? '', file)
  }
}

/** Appens fælles log. */
export const log = new Logger()
