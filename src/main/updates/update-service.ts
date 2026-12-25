import type { UpdateStatus } from '@shared/types'
import { log } from '../diagnostics/logger'

/** Den del af electron-updater, appen bruger. Holder biblioteket ude af resten af koden og testene. */
export interface Updater {
  /** Versionsnummeret på en nyere version, eller null. */
  check(): Promise<string | null>
  /** Henter den fundne version. Installerer den ikke. */
  download(onProgress: (percent: number) => void): Promise<void>
  /** Afslutter appen og starter den nye version. onError kaldes, hvis det ikke lykkes. */
  install(onError: (error: unknown) => void): void
}

export interface UpdateSource {
  availability: 'ready' | 'unsupported' | 'not-configured'
  /** Biblioteket indlæses først, når der faktisk skal tjekkes. */
  load: () => Promise<Updater>
}

const VERSION = /^\d{1,6}\.\d{1,6}\.\d{1,6}(-[0-9A-Za-z.-]{1,20})?$/
const NETWORK_ERROR =
  /net::ERR_|HTTP_ERROR_(408|429|5\d\d)|ENOTFOUND|EAI_AGAIN|ECONN|ENETUNREACH|EHOSTUNREACH|ETIMEDOUT|timed out/

/**
 * Finder, henter og installerer nye versioner. Hvert skridt kræver, at brugeren beder om det.
 * En genstart fjerner alle skjolde, så appen må aldrig selv genstarte midt i et møde.
 */
export class UpdateService {
  private current: UpdateStatus
  private updater: Promise<Updater> | null = null
  /** Det igangværende tjek er automatisk, og brugeren har ikke selv bedt om et imens. */
  private quiet = false

  constructor(
    private readonly source: UpdateSource,
    private readonly onChange: () => void
  ) {
    const { availability } = source
    this.current = { state: availability === 'ready' ? 'idle' : availability }
  }

  get status(): UpdateStatus {
    return this.current
  }

  /** automatic: tjekket ved opstart. Er computeren offline, skal det ikke ligne en fejl. */
  async check({ automatic = false } = {}): Promise<void> {
    if (!automatic) this.quiet = false
    if (!['idle', 'up-to-date', 'available', 'error'].includes(this.current.state)) return
    this.quiet = automatic
    this.set({ state: 'checking' })
    try {
      const version = await (await this.load()).check()
      if (version === null) {
        log.info('Ingen ny version')
        this.set({ state: 'up-to-date' })
        return
      }
      // Teksten kommer udefra og vises i menuen og indstillingerne.
      if (!VERSION.test(version)) throw new Error('Ugyldigt versionsnummer')
      log.info('Ny version fundet', { version })
      this.set({ state: 'available', version })
    } catch (error) {
      this.fail('Kunne ikke tjekke for opdateringer', error, this.quiet)
    }
  }

  async download(): Promise<void> {
    if (this.current.state !== 'available') return
    const { version } = this.current
    this.set({ state: 'downloading', version, percent: 0 })
    try {
      await (await this.load()).download((value) => this.progress(value))
      log.info('Opdateringen er hentet', { version })
      this.set({ state: 'ready', version })
    } catch (error) {
      this.fail('Kunne ikke hente opdateringen', error)
    }
  }

  /** beforeQuit gemmer det, der mangler. Den kaldes kun, hvis der er noget at installere. */
  async install(beforeQuit: () => void): Promise<void> {
    if (this.current.state !== 'ready') return
    const { version } = this.current
    this.set({ state: 'installing', version })
    const failed = (error: unknown): void => this.fail('Kunne ikke installere opdateringen', error)
    try {
      const updater = await this.load()
      beforeQuit()
      log.info('Opdateringen installeres', { version })
      updater.install(failed)
    } catch (error) {
      failed(error)
    }
  }

  private load(): Promise<Updater> {
    this.updater ??= this.source.load().catch((error: unknown) => {
      this.updater = null
      throw error
    })
    return this.updater
  }

  private progress(value: number): void {
    if (this.current.state !== 'downloading' || !Number.isFinite(value)) return
    const percent = Math.floor(Math.min(Math.max(value, 0), 100))
    if (percent > this.current.percent) this.set({ ...this.current, percent })
  }

  private fail(message: string, error: unknown, silent = false): void {
    const { code } = (error ?? {}) as { code?: unknown }
    // Resten af teksten kan være serverens svar med headers og cookies.
    const reason = error instanceof Error ? error.message.split('\n', 1)[0]?.slice(0, 200) : typeof error
    log.warn(message, { reason, ...(typeof code === 'string' ? { code } : {}) })
    if (silent) return this.set({ state: 'idle' })
    const network = NETWORK_ERROR.test(`${String(code)} ${reason}`)
    this.set({ state: 'error', error: network ? 'network' : 'failed' })
  }

  private set(status: UpdateStatus): void {
    this.current = status
    this.onChange()
  }
}
