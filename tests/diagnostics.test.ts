import { EventEmitter } from 'node:events'
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { join } from 'node:path'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { installErrorHandlers } from '../src/main/diagnostics/error-handlers'
import { BACKUP_FILE, log, LOG_FILE, Logger } from '../src/main/diagnostics/logger'
import { describeError, formatDetails, REDACTED, sanitize } from '../src/main/diagnostics/sanitize'
import { en } from '@shared/i18n/en'
import { da } from '@shared/i18n/da'

const KEY = 'SHIELD-1b2c3d4e-5f60-4711-8abc-0123456789ab'
let directory = ''
const read = (file: string) => readFileSync(join(directory, file), 'utf8')

beforeEach(() => {
  directory = join(mkdtempSync(join(tmpdir(), 'screenshield-')), 'logs')
})

describe('Logger', () => {
  const setup = (maxBytes?: number) => {
    const logger = new Logger()
    logger.open({ directory, ...(maxBytes ? { maxBytes } : {}) })
    return logger
  }

  it('skriver tidspunkt, niveau og besked', () => {
    const logger = setup()
    logger.info('Appen starter', { version: '1.0.0' })
    logger.warn('Pas på')
    logger.error('Fejl', new Error('uheld'))
    const lines = read(LOG_FILE).trimEnd().split('\n')
    expect(lines).toHaveLength(3)
    expect(lines[0]).toMatch(/^\d{4}-\d\d-\d\dT[\d:.]+Z INFO {2}Appen starter {"version":"1\.0\.0"}$/)
    expect(lines[1]).toContain(' WARN  Pas på')
    expect(lines[2]).toContain(' ERROR Fejl Error: uheld | at ')
  })
  it('roterer ved grænsen og beholder kun én backup', () => {
    const logger = setup(1000)
    for (let i = 0; i < 100; i++) logger.info(`Linje ${i}`)
    expect(readdirSync(directory).sort()).toEqual([LOG_FILE, BACKUP_FILE].sort())
    for (const file of [LOG_FILE, BACKUP_FILE]) {
      expect(statSync(join(directory, file)).size).toBeLessThanOrEqual(1000)
    }
    // Ingen linjer går tabt i selve skiftet, og de kommer i rækkefølge på tværs af filerne.
    const numbers = logger.recent(20).map((line) => Number(line.split(' ').at(-1)))
    expect(numbers).toEqual(Array.from({ length: 20 }, (_, i) => 80 + i))
  })
  it('regner en gammel logfil med efter genstart', () => {
    setup(1000).info('x '.repeat(400))
    setup(1000).info('y '.repeat(400))
    expect(read(BACKUP_FILE)).toContain('x x')
    expect(read(LOG_FILE)).toContain('y y')
  })
  it('bremser en fejl, der gentages i en løkke', () => {
    const logger = setup()
    for (let i = 0; i < 5000; i++) logger.error('Igen')
    const lines = read(LOG_FILE).trimEnd().split('\n')
    expect(lines).toHaveLength(201)
    expect(lines.at(-1)).toContain('For mange linjer')
  })
  it('tåler, at mappen slettes eller ikke kan oprettes', () => {
    const logger = setup()
    logger.info('før')
    rmSync(directory, { recursive: true })
    logger.info('efter')
    expect(read(LOG_FILE)).toContain('efter')

    const blocked = new Logger()
    const file = join(directory, 'fil')
    writeFileSync(file, '')
    blocked.open({ directory: join(file, 'logs') })
    expect(() => blocked.error('x')).not.toThrow()
    expect(blocked.recent(5)).toEqual([])
  })
  it('skriver intet, før den er åbnet', () => {
    const logger = new Logger()
    logger.info('x')
    expect(logger.recent(5)).toEqual([])
    expect(existsSync(directory)).toBe(false)
  })
  it('fjerner værdier i brug, både ved skrivning og læsning', () => {
    const logger = setup()
    logger.info('Før: Løntal 2026')
    logger.protect(() => ['Løntal 2026'])
    logger.info('Efter: Løntal 2026')
    expect(read(LOG_FILE)).toContain(`Efter: ${REDACTED}`)
    expect(logger.recent(5).join()).not.toContain('Løntal')
  })
})

describe('sanitize', () => {
  it.each([
    ['licensnøgle', `Fejl for ${KEY}`, '1b2c3d4e'],
    ['nøgle i grupper', 'Brugte ABCD-1234-EFGH-5678 her', 'ABCD'],
    ['nøgle i JSON', '{"key": "min hemmelige", "n": 1}', 'hemmelige'],
    ['nøgle i afbrudt JSON', '"license_key":"min hemmelige', 'hemmelige'],
    ['etiket', 'customLabel: Fyringer i maj', 'Fyringer'],
    ['bearer', 'Authorization: Bearer abc.def', 'abc.def'],
    ['Polar-token', 'fik polar_oat_x', 'oat_x'],
    ['lang kode', 'id a8f5f167f44f4964e6c998dee827110c', 'a8f5'],
    ['mail', 'fra jens.hansen+x@firma.dk i dag', 'hansen'],
    ['IP-adresse', 'connect 192.168.1.20:443', '192.168'],
    ['Mac-sti', '/Users/Jens Hansen/Library/x.json', 'Jens'],
    ['Windows-sti', 'C:\\Users\\Jens Hansen\\AppData\\x', 'Jens'],
    ['Windows-sti i JSON', '"C:\\\\Users\\\\Jens\\\\AppData"', 'Jens'],
    ['fil-URL', 'file:///C:/Users/Jens%20Hansen/app.js', 'Hansen'],
    ['hjemmemappe', join(homedir(), 'x'), homedir()],
    ['forespørgsel', 'https://api.polar.sh/v1/x?navn=Jens', 'Jens']
  ])('fjerner %s', (_, input, secret) => {
    expect(sanitize(input)).not.toContain(secret)
  })
  it.each([
    'Genvejen Control+Shift+H blev afvist',
    'Ugyldige data afvist: settings:set-appearance',
    'Error EBUSY: resource busy | at JsonStore.load (index.js:120:15)',
    '{"version":"1.0.0","platform":"windows","arch":"x64"}',
    'Windows 10.0.26100, Chrome 142.0.7444.235'
  ])('lader brugbar tekst stå: %s', (text) => {
    expect(sanitize(text)).toBe(text)
  })
  it('holder én hændelse på én linje og begrænser længden', () => {
    expect(sanitize('a\n2026-01-01 INFO falsk\r\nb')).toBe('a | 2026-01-01 INFO falsk | b')
    expect(sanitize('ord '.repeat(50_000)).length).toBeLessThan(1600)
  })
  it('er hurtig på ondsindet lange tekster', () => {
    const start = performance.now()
    for (const part of ['a1-', 'a@', 'key', '/Users/', 'A1B2-', '1.']) sanitize(part.repeat(20_000))
    expect(performance.now() - start).toBeLessThan(1000)
  })
  it('fjerner følsomme felter uanset indhold, også indlejret', () => {
    const text = formatDetails({
      reason: 'crashed',
      license: { key: 'abc', activationId: 'def', deviceName: 'Jens-PC' },
      appearance: { customLabel: 'Bonus', style: 'solid' },
      accessToken: 'ghi'
    })
    for (const secret of ['abc', 'def', 'Jens', 'Bonus', 'ghi']) expect(text).not.toContain(secret)
    expect(text).toContain('crashed')
    expect(text).toContain('solid')
  })
  it('citerer ikke filindhold fra en JSON-fejl', () => {
    let error: unknown
    try {
      JSON.parse('Bonus')
    } catch (caught) {
      error = caught
    }
    expect(String(error)).toContain('Bonus')
    expect(describeError(error)).not.toContain('Bonus')
  })
  it('tåler cirkulære objekter og værdier, der ikke er fejl', () => {
    const loop: { self?: object } = {}
    loop.self = loop
    expect(formatDetails(loop)).toBe('[kan ikke vises]')
    expect(formatDetails(undefined)).toBe('undefined')
    expect(describeError('Bonus')).toBe('Ikke et Error-objekt: string')
  })
})

describe('global fejlfangst', () => {
  it('logger fejlen og gemmer med det samme', () => {
    log.open({ directory })
    const target = new EventEmitter()
    const save = vi.fn()
    installErrorHandlers(target, save)
    target.emit('uncaughtException', new TypeError('uheld'))
    target.emit('unhandledRejection', 'Bonus')
    expect(save).toHaveBeenCalledTimes(2)
    expect(read(LOG_FILE)).toContain('Uventet fejl TypeError: uheld')
    expect(read(LOG_FILE)).toContain('Uventet afvist promise {"type":"string"}')
    expect(read(LOG_FILE)).not.toContain('Bonus')
  })
  it('tåler, at selve gemningen fejler', () => {
    log.open({ directory })
    const target = new EventEmitter()
    installErrorHandlers(target, () => {
      throw new Error('disk fuld')
    })
    expect(() => target.emit('uncaughtException', new Error('x'))).not.toThrow()
    expect(read(LOG_FILE)).toContain('disk fuld')
  })
})

describe('tekster til fejlfinding', () => {
  it('har de samme nøgler på dansk og engelsk, og alle er oversat', () => {
    const danish = da.settings.diagnostics
    const english = en.settings.diagnostics
    expect(Object.keys(english)).toEqual(Object.keys(danish))
    for (const key of Object.keys(danish) as (keyof typeof danish)[]) {
      expect(danish[key].trim()).not.toBe('')
      expect(english[key].trim()).not.toBe('')
      expect(english[key]).not.toBe(danish[key])
    }
  })
})
