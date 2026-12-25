import { EventEmitter } from 'node:events'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { log } from '../src/main/diagnostics/logger'
import { createUpdateSource } from '../src/main/updates/create-update-source'
import { UpdateService, type Updater, type UpdateSource } from '../src/main/updates/update-service'
import { da } from '@shared/i18n/da'
import { en } from '@shared/i18n/en'

const fake = vi.hoisted(() => ({ packaged: true, loads: 0, autoUpdater: {} as Record<string, unknown> }))
vi.mock('electron', () => ({
  app: {
    get isPackaged() {
      return fake.packaged
    }
  }
}))
vi.mock('electron-updater', () => {
  fake.loads++
  return { autoUpdater: fake.autoUpdater }
})

let directory = ''
const logText = () => readFileSync(join(directory, 'screenshield.log'), 'utf8')
beforeEach(() => {
  directory = mkdtempSync(join(tmpdir(), 'screenshield-'))
  log.open({ directory })
})

function setup(over: Partial<Updater> = {}, availability: UpdateSource['availability'] = 'ready') {
  const updater = {
    check: vi.fn(async (): Promise<string | null> => '1.1.0'),
    download: vi.fn(async () => undefined),
    install: vi.fn(),
    ...over
  }
  const load = vi.fn(async (): Promise<Updater> => updater)
  const states: string[] = []
  const service: UpdateService = new UpdateService({ availability, load }, () =>
    states.push(service.status.state)
  )
  return { service, updater, load, states }
}

describe('UpdateService', () => {
  it('finder en ny version, men henter den ikke af sig selv', async () => {
    const { service, updater, states } = setup()
    expect(service.status).toEqual({ state: 'idle' })
    await service.check({ automatic: true })
    expect(states).toEqual(['checking', 'available'])
    expect(service.status).toEqual({ state: 'available', version: '1.1.0' })
    expect(updater.download).not.toHaveBeenCalled()
    expect(updater.install).not.toHaveBeenCalled()
    expect(logText()).toContain('Ny version fundet {"version":"1.1.0"}')
  })
  it('melder, at der ikke er en ny version', async () => {
    const { service } = setup({ check: async () => null })
    await service.check()
    expect(service.status).toEqual({ state: 'up-to-date' })
    expect(logText()).toContain('Ingen ny version')
  })
  it.each([
    ['net::ERR_INTERNET_DISCONNECTED', undefined, 'network'],
    ['getaddrinfo ENOTFOUND github.com', 'ENOTFOUND', 'network'],
    ['503 Service Unavailable', 'HTTP_ERROR_503', 'network'],
    ['404 Not Found', 'HTTP_ERROR_404', 'failed'],
    ['Cannot find latest.yml', 'ERR_UPDATER_CHANNEL_FILE_NOT_FOUND', 'failed']
  ])('viser fejlen %s som den rigtige type og kan prøve igen', async (message, code, error) => {
    const check = vi.fn<() => Promise<string | null>>().mockRejectedValueOnce(Object.assign(new Error(message), { code }))
    const { service } = setup({ check: check.mockResolvedValue('1.1.0') })
    await service.check()
    expect(service.status).toEqual({ state: 'error', error })
    await service.check()
    expect(service.status.state).toBe('available')
  })
  it('viser ikke en fejl, når det automatiske tjek sker offline', async () => {
    const { service } = setup({ check: () => Promise.reject(new Error('net::ERR_FAILED')) })
    await service.check({ automatic: true })
    expect(service.status).toEqual({ state: 'idle' })
    expect(logText()).toContain('Kunne ikke tjekke')
  })
  it('viser fejlen, hvis brugeren trykker, mens det automatiske tjek er i gang', async () => {
    let reject: (error: Error) => void = () => undefined
    const { service, updater } = setup({ check: () => new Promise((_, no) => (reject = no)) })
    const check = vi.spyOn(updater, 'check')
    const running = service.check({ automatic: true })
    await service.check()
    await vi.waitFor(() => expect(check).toHaveBeenCalledTimes(1))
    reject(new Error('net::ERR_FAILED'))
    await running
    expect(service.status).toEqual({ state: 'error', error: 'network' })
  })
  it('logger kun fejlens første linje, aldrig headers eller mapper med brugerens navn', async () => {
    const error = new Error('403 Forbidden /Users/Jens/x\nHeaders: {"set-cookie":"hemmelig"}')
    const { service } = setup({ check: () => Promise.reject(error) })
    await service.check()
    expect(logText()).toContain('403 Forbidden')
    expect(logText()).not.toMatch(/hemmelig|Jens/)
  })
  it('afviser et versionsnummer, der ikke er et', async () => {
    for (const version of ['<b>1</b>', '1.1', `1.1.0-${'x'.repeat(50)}`]) {
      const { service } = setup({ check: async () => version })
      await service.check()
      expect(service.status.state).toBe('error')
    }
  })
  it('henter med hele procenter og installerer først, når brugeren beder om det', async () => {
    const percents: number[] = []
    const { service, updater } = setup({
      download: async (onProgress) => {
        for (const value of [0.2, 40.1, 40.9, 39, Number.NaN, 250]) {
          onProgress(value)
          if (service.status.state === 'downloading') percents.push(service.status.percent)
        }
      }
    })
    const save = vi.fn()
    await service.download()
    await service.install(save)
    expect(service.status.state).toBe('idle')

    await service.check()
    await service.install(save)
    await service.download()
    expect(percents).toEqual([0, 40, 40, 40, 40, 100])
    expect(service.status).toEqual({ state: 'ready', version: '1.1.0' })
    expect(updater.install).not.toHaveBeenCalled()
    expect(save).not.toHaveBeenCalled()

    await Promise.all([service.install(save), service.install(save)])
    expect(save).toHaveBeenCalledTimes(1)
    expect(updater.install).toHaveBeenCalledTimes(1)
  })
  it('mister ikke en hentet version ved et nyt tjek', async () => {
    const { service, updater } = setup()
    await service.check()
    await service.download()
    await service.check()
    expect(service.status.state).toBe('ready')
    expect(updater.check).toHaveBeenCalledTimes(1)
  })
  it('melder fejl under hentning og installation', async () => {
    const broken = setup({ download: () => Promise.reject(new Error('sha512 checksum mismatch')) })
    await broken.service.check()
    await broken.service.download()
    expect(broken.service.status).toEqual({ state: 'error', error: 'failed' })

    const unsigned = setup({ install: (onError) => onError(new Error('Could not get code signature')) })
    await unsigned.service.check()
    await unsigned.service.download()
    await unsigned.service.install(() => undefined)
    expect(unsigned.service.status).toEqual({ state: 'error', error: 'failed' })
    expect(logText()).toContain('Could not get code signature')
  })
  it.each(['unsupported', 'not-configured'] as const)('gør intet, når status er %s', async (availability) => {
    const { service, load } = setup({}, availability)
    await service.check()
    await service.download()
    await service.install(() => undefined)
    expect(service.status).toEqual({ state: availability })
    expect(load).not.toHaveBeenCalled()
  })
})

describe('createUpdateSource', () => {
  const original = Object.getOwnPropertyDescriptor(process, 'resourcesPath')
  const config = (text: string) => writeFileSync(join(directory, 'app-update.yml'), text)
  beforeEach(() => {
    fake.packaged = true
    Object.defineProperty(process, 'resourcesPath', { value: directory, configurable: true })
    config('provider: github\nowner: firma\nrepo: app\n')
  })
  afterEach(() => {
    if (original) Object.defineProperty(process, 'resourcesPath', original)
    else Reflect.deleteProperty(process, 'resourcesPath')
  })

  it('er slået fra i udvikling og på Linux uden at indlæse biblioteket', async () => {
    expect(createUpdateSource('other').availability).toBe('unsupported')
    fake.packaged = false
    for (const platform of ['macos', 'windows'] as const) {
      const service = new UpdateService(createUpdateSource(platform), () => undefined)
      await service.check()
      expect(service.status).toEqual({ state: 'unsupported' })
    }
    expect(fake.loads).toBe(0)
  })
  it('kræver, at udgivelsesstedet er udfyldt', () => {
    expect(createUpdateSource('macos').availability).toBe('ready')
    config('provider: github\nowner: REPLACE_ME\nrepo: app\n')
    expect(createUpdateSource('windows').availability).toBe('not-configured')
    config('')
    expect(createUpdateSource('windows').availability).toBe('not-configured')
    Object.defineProperty(process, 'resourcesPath', { value: '/findes/ikke', configurable: true })
    expect(createUpdateSource('windows').availability).toBe('not-configured')
  })
  it('slår alt automatisk fra i electron-updater', async () => {
    const events = new EventEmitter()
    const quitAndInstall = vi.fn()
    Object.assign(fake.autoUpdater, {
      on: events.on.bind(events),
      off: events.off.bind(events),
      checkForUpdates: async () => ({ isUpdateAvailable: true, updateInfo: { version: '2.0.0' } }),
      downloadUpdate: async () => events.emit('download-progress', { percent: 50 }),
      quitAndInstall
    })
    const updater = await createUpdateSource('windows').load()
    expect(fake.autoUpdater).toMatchObject({
      autoDownload: false,
      autoInstallOnAppQuit: false,
      allowDowngrade: false,
      allowPrerelease: false,
      logger: null
    })
    expect(await updater.check()).toBe('2.0.0')
    const progress = vi.fn()
    await updater.download(progress)
    expect(progress).toHaveBeenCalledWith(50)
    expect(events.listenerCount('download-progress')).toBe(0)
    // En fejl før installationen må ikke blive til en uventet fejl i hele appen.
    expect(() => events.emit('error', new Error('x'))).not.toThrow()
    const onError = vi.fn()
    updater.install(onError)
    expect(quitAndInstall).toHaveBeenCalledTimes(1)
    events.emit('error', new Error('signatur'))
    expect(onError).toHaveBeenCalledTimes(1)
  })
})

describe('konfiguration og tekster', () => {
  it('har ingen token i electron-builder.yml og udgiver aldrig fra et build', () => {
    const root = join(import.meta.dirname, '..')
    const config = readFileSync(join(root, 'electron-builder.yml'), 'utf8')
    expect(config).toMatch(/^publish:\n {2}provider: github$/m)
    expect(config).not.toMatch(/^\s*token:/m)
    expect(config).toMatch(/target: zip/)
    const { scripts } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as {
      scripts: Record<string, string>
    }
    for (const [name, script] of Object.entries(scripts)) {
      if (name.startsWith('dist:')) expect(script).toContain('--publish never')
    }
  })
  it('har de samme nøgler på dansk og engelsk', () => {
    const keys = (texts: typeof da) => [
      Object.keys(texts.settings.updates),
      Object.keys(texts.settings.updates.errors),
      Object.keys(texts.tray)
    ]
    expect(keys(en)).toEqual(keys(da))
  })
})
